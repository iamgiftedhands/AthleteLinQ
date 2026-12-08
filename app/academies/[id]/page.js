"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import "../../m3.css";

export default function AcademyPage() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [academy, setAcademy] = useState(null);
  const [squad, setSquad] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: p } = await supabase
        .from("profiles").select("id, full_name, state, photo_url, role").eq("id", id).single();
      if (!p || p.role !== "academy") { setLoading(false); return; }
      setProfile(p);

      const [{ data: a }, { data: r }] = await Promise.all([
        supabase.from("academies").select("*").eq("profile_id", id).single(),
        supabase
          .from("roster_members")
          .select("athlete_id, profiles!roster_members_athlete_id_fkey(full_name, state, photo_url)")
          .eq("academy_id", id),
      ]);
      setAcademy(a);
      setSquad(r || []);
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <div className="container"><div className="card">Loading...</div></div>;
  if (!profile) return (
    <div className="container"><div className="card">
      <h1>Academy not found</h1>
      <p className="sub">This page does not exist or is not an academy account.</p>
    </div></div>
  );

  return (
    <div className="container" style={{ maxWidth: 680 }}>
      <div className="card">
        <div className="profile-head">
          {profile.photo_url ? (
            <img src={profile.photo_url} alt={profile.full_name} className="avatar-lg" />
          ) : (
            <div className="avatar-lg avatar-empty">{profile.full_name.charAt(0).toUpperCase()}</div>
          )}
          <div>
            <h1 style={{ marginBottom: 4 }}>{academy?.club_name || profile.full_name}</h1>
            <div className="card-meta muted">
              {[academy?.home_location, profile.state].filter(Boolean).join(" · ")}
            </div>
            <div className="card-meta" style={{ marginTop: 6 }}>
              {squad.length} {squad.length === 1 ? "player" : "players"} on the roster
            </div>
          </div>
        </div>
      </div>

      <h2 className="section-title">Squad</h2>
      {squad.length === 0 && (
        <div className="card"><p className="sub" style={{ marginBottom: 0 }}>No players listed yet.</p></div>
      )}
      {squad.length > 0 && (
        <div className="card">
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
