"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import "../m3.css";

const SPORTS = ["Football","Basketball","Athletics (Track & Field)","Boxing","Wrestling","Tennis","Table Tennis","Volleyball","Handball","Badminton","Para Sports","Other"];

export default function ManageRoster() {
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [squad, setSquad] = useState([]);
  const [rows, setRows] = useState([]);
  const [term, setTerm] = useState("");
  const [sport, setSport] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [msg, setMsg] = useState(null);

  const loadSquad = useCallback(async (academyId) => {
    const { data } = await supabase
      .from("roster_members")
      .select("athlete_id, joined_at, profiles!roster_members_athlete_id_fkey(full_name, state, photo_url)")
      .eq("academy_id", academyId)
      .order("joined_at", { ascending: true });
    setSquad(data || []);
  }, []);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push("/login");
      const { data: p } = await supabase.from("profiles").select("id, full_name, role").eq("id", user.id).single();
      if (!p || p.role !== "academy") return router.push("/dashboard");
      setMe(p);
      await loadSquad(p.id);
      setLoading(false);
    }
    init();
  }, [router, loadSquad]);

  async function search() {
    setMsg(null);
    let q = supabase
      .from("athletes")
      .select("profile_id, sport, position, profiles(full_name, state, photo_url)")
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

  async function add(r) {
    setBusyId(r.profile_id);
    setMsg(null);
    const { error } = await supabase.from("roster_members").insert({
      academy_id: me.id,
      athlete_id: r.profile_id,
    });
    setBusyId(null);
    if (error) {
      const dup = (error.message || "").toLowerCase().includes("duplicate");
      return setMsg({
        type: "error",
        text: dup
          ? `${r.profiles.full_name} is already on a roster. An athlete can only belong to one academy at a time.`
          : "Could not add: " + error.message,
      });
    }
    await loadSquad(me.id);
    setMsg({ type: "success", text: `${r.profiles.full_name} added to your roster.` });
  }

  async function remove(member) {
    const name = member.profiles?.full_name || "this athlete";
    if (!confirm(`Remove ${name} from your roster?`)) return;
    await supabase.from("roster_members").delete()
      .eq("academy_id", me.id).eq("athlete_id", member.athlete_id);
    await loadSquad(me.id);
  }

  const inSquad = squad.map((s) => s.athlete_id);

  if (loading) return <div className="container"><div className="card">Loading...</div></div>;

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="card">
        <h1>My roster</h1>
        <p className="sub">
          Add the athletes who play for {me.full_name}. Your squad appears on
          your academy page, and each player&apos;s profile shows they play for you.
        </p>

        {squad.length === 0 && (
          <p className="sub" style={{ marginBottom: 0 }}>
            No players yet — search below to add your first.
          </p>
        )}

        {squad.map((m) => (
          <div className="result-row" key={m.athlete_id}>
            {m.profiles?.photo_url ? (
              <img src={m.profiles.photo_url} alt="" className="avatar-sm" />
            ) : (
              <div className="avatar-sm avatar-empty" style={{ fontSize: 18 }}>
                {(m.profiles?.full_name || "?").charAt(0).toUpperCase()}
              </div>
            )}
            <div className="grow">
              <Link href={`/athletes/${m.athlete_id}`} className="name">{m.profiles?.full_name}</Link>
              <div className="card-meta muted">{m.profiles?.state}</div>
            </div>
            <button className="btn-inline danger" onClick={() => remove(m)}>Remove</button>
          </div>
        ))}

        <button className="btn btn-secondary" onClick={() => router.push("/dashboard")}>
          Back to dashboard
        </button>
      </div>

      <div className="card">
        <h1 style={{ fontSize: 18 }}>Add players</h1>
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

        {rows.map((r) => {
          const already = inSquad.includes(r.profile_id);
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
                <span className="name">{r.profiles.full_name}</span>
                <div className="card-meta muted">
                  {[r.sport, r.position, r.profiles.state].filter(Boolean).join(" · ")}
                </div>
              </div>
              <button
                className="btn-inline"
                disabled={already || busyId === r.profile_id}
                onClick={() => add(r)}
              >
                {already ? "On roster" : busyId === r.profile_id ? "Adding..." : "Add"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
