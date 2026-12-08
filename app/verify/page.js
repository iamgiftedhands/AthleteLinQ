"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import "../m3.css";

const SPORTS = ["Football","Basketball","Athletics (Track & Field)","Boxing","Wrestling","Tennis","Table Tennis","Volleyball","Handball","Badminton","Para Sports","Other"];

function ageFrom(dob) {
  if (!dob) return null;
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000));
}

export default function VerifyAthletes() {
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [mine, setMine] = useState([]); // athlete ids this coach already verified
  const [term, setTerm] = useState("");
  const [sport, setSport] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [msg, setMsg] = useState(null);

  const loadMine = useCallback(async (coachId) => {
    const { data } = await supabase.from("verifications").select("athlete_id").eq("coach_id", coachId);
    setMine((data || []).map((r) => r.athlete_id));
  }, []);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push("/login");
      const { data: p } = await supabase
        .from("profiles").select("id, full_name, role, is_approved").eq("id", user.id).single();
      if (!p || p.role !== "coach") return router.push("/dashboard");
      setMe(p);
      if (p.is_approved) await loadMine(p.id);
      setLoading(false);
    }
    init();
  }, [router, loadMine]);

  async function search() {
    setMsg(null);
    let q = supabase
      .from("athletes")
      .select("profile_id, sport, position, date_of_birth, trust_level, profiles(full_name, state, photo_url)")
      .limit(50);
    if (sport) q = q.eq("sport", sport);
    const { data } = await q;
    let list = (data || []).filter((r) => r.profiles && r.profiles.full_name);
    if (term.trim()) {
      const t = term.trim().toLowerCase();
      list = list.filter((r) => r.profiles.full_name.toLowerCase().includes(t));
    }
    setRows(list);
    if (list.length === 0) setMsg({ type: "error", text: "No athletes matched that search." });
  }

  async function verify(r) {
    const name = r.profiles.full_name;
    const ok = confirm(
      `Verify ${name}?\n\nYou are vouching that you know this athlete personally and that their details are accurate. ` +
      `Your name will be shown publicly on their profile as the coach who verified them.\n\nThis cannot be undone.`
    );
    if (!ok) return;

    setBusyId(r.profile_id);
    setMsg(null);
    const { error } = await supabase.from("verifications").insert({
      athlete_id: r.profile_id,
      coach_id: me.id,
    });
    setBusyId(null);

    if (error) {
      const dup = (error.message || "").toLowerCase().includes("duplicate");
      return setMsg({
        type: "error",
        text: dup ? `You have already verified ${name}.` : "Could not verify: " + error.message,
      });
    }
    setMine((prev) => [...prev, r.profile_id]);
    setMsg({ type: "success", text: `${name} is now LinQ Verified — Level 2.` });
  }

  if (loading) return <div className="container"><div className="card">Loading...</div></div>;

  if (!me.is_approved) {
    return (
      <div className="container" style={{ maxWidth: 560 }}>
        <div className="card">
          <h1>Verify athletes</h1>
          <div className="pending-note">
            <strong>Your coach account is pending approval.</strong>
            The AthleteLinQ team confirms every coach before their verifications
            count, so that a LinQ badge always means something. We will be in
            touch shortly.
          </div>
          <button className="btn btn-secondary" onClick={() => router.push("/dashboard")}>
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="card">
        <h1>Verify athletes</h1>
        <p className="sub">
          Only vouch for athletes you train or have seen play. Your name appears
          publicly on every profile you verify.
        </p>

        <div className="search-row">
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Search by name"
          />
          <select value={sport} onChange={(e) => setSport(e.target.value)}>
            <option value="">All sports</option>
            {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="btn-inline" onClick={search}>Search</button>
        </div>

        {msg && <div className={msg.type}>{msg.text}</div>}
        <button className="btn btn-secondary" onClick={() => router.push("/dashboard")}>
          Back to dashboard
        </button>
      </div>

      {rows.length > 0 && (
        <div className="card">
          {rows.map((r) => {
            const age = ageFrom(r.date_of_birth);
            const done = mine.includes(r.profile_id);
            return (
              <div className="result-row" key={r.profile_id}>
                {r.profiles.photo_url ? (
                  <img src={r.profiles.photo_url} alt="" className="avatar-sm" />
                ) : (
                  <div className="avatar-sm avatar-empty" style={{ fontSize: 18 }}>
                    {r.profiles.full_name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="grow">
                  <Link href={`/athletes/${r.profile_id}`} className="name">{r.profiles.full_name}</Link>
                  <div className="card-meta muted">
                    {[r.sport, r.position, age !== null ? `${age} yrs` : null, r.profiles.state]
                      .filter(Boolean).join(" · ")}
                  </div>
                </div>
                <button
                  className="btn-inline"
                  disabled={done || busyId === r.profile_id}
                  onClick={() => verify(r)}
                >
                  {done ? "✓ Verified by you" : busyId === r.profile_id ? "Verifying..." : "Verify"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
