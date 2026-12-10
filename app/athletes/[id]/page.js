"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import "../../m3.css";

function ageFrom(dob) {
  if (!dob) return null;
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000));
}

export default function AthleteProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [athlete, setAthlete] = useState(null);
  const [videos, setVideos] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: p } = await supabase
        .from("profiles")
        .select("id, full_name, state, photo_url, role")
        .eq("id", id)
        .single();
      if (!p || p.role !== "athlete") { setLoading(false); return; }
      setProfile(p);

      const [{ data: a }, { data: v }, { data: ver }, { data: rm }] = await Promise.all([
        supabase.from("athletes").select("*").eq("profile_id", id).single(),
        supabase.from("videos").select("*").eq("athlete_id", id).eq("status", "ready").order("created_at", { ascending: false }),
        supabase
          .from("verifications")
          .select("created_at, coach_id, profiles!verifications_coach_id_fkey(full_name)")
          .eq("athlete_id", id)
          .order("created_at", { ascending: true }),
        supabase
          .from("roster_members")
          .select("academy_id, academies(club_name)")
          .eq("athlete_id", id)
          .maybeSingle(),
      ]);
      setAthlete(a);
      setVideos(v || []);
      setVouchers(ver || []);
      setClub(rm || null);
      setLoading(false);
    }
    load();
  }, [id]);

  function videoUrl(path) {
    return supabase.storage.from("videos").getPublicUrl(path).data.publicUrl;
  }

  if (loading) return <div className="container"><div className="card">Loading…</div></div>;
  if (!profile) return (
    <div className="container"><div className="card">
      <h1>Athlete not found</h1>
      <p className="sub">This profile does not exist, or it is not an athlete account.</p>
      <Link href="/athletes"><button className="btn">Back to discover</button></Link>
    </div></div>
  );

  const age = ageFrom(athlete?.date_of_birth);
  const level = athlete?.trust_level || 1;
  const facts = [
    athlete?.sport && ["Sport", athlete.sport],
    athlete?.position && ["Position", athlete.position],
    age !== null && ["Age", `${age} years`],
    profile.state && ["Based in", profile.state],
  ].filter(Boolean);

  return (
    <div className="container" style={{ maxWidth: 780 }}>
      <div className="card" style={{ marginTop: 32 }}>
        <div className="profile-head">
          {profile.photo_url ? (
            <img src={profile.photo_url} alt={profile.full_name} className="avatar-lg" />
          ) : (
            <div className="avatar-lg avatar-empty">{profile.full_name.charAt(0).toUpperCase()}</div>
          )}
          <div style={{ flex: 1, minWidth: 220 }}>
            <h1 style={{ fontSize: 30, marginBottom: 8 }}>{profile.full_name}</h1>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              {level >= 2 ? (
                <span className="verified-chip">✓ LinQ Verified, level {level}</span>
              ) : (
                <span className="registered-chip">Registered, level 1</span>
              )}
              {club?.academy_id && (
                <Link href={`/academies/${club.academy_id}`} className="roster-tag">
                  Plays for {club.academies?.club_name || "an academy"}
                </Link>
              )}
            </div>
          </div>
        </div>

        {facts.length > 0 && (
          <dl className="fact-row">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}

        {athlete?.bio && <p className="bio">{athlete.bio}</p>}

        {vouchers.length > 0 ? (
          <div className="vouch-list">
            <strong>
              Verified by {vouchers.length} coach{vouchers.length > 1 ? "es" : ""}
            </strong>
            {vouchers.map((v) => (
              <span key={v.coach_id}>
                {v.profiles?.full_name || "A coach"} on{" "}
                {new Date(v.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            ))}
          </div>
        ) : (
          <div className="vouch-list">
            <strong>Not yet verified</strong>
            <span>No coach has vouched for this athlete on AthleteLinQ.</span>
          </div>
        )}
      </div>

      <h2 className="section-title">Highlights</h2>
      {videos.length === 0 && (
        <div className="empty-state">No videos uploaded yet.</div>
      )}
      {videos.map((v) => (
        <div className="card" key={v.id}>
          <video controls preload="metadata" src={videoUrl(v.playback_id)} className="video-player" />
          <div className="video-row"><strong>{v.title}</strong></div>
        </div>
      ))}
    </div>
  );
}
