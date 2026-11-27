import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { DayPicker } from "react-day-picker";
import "react-day-picker/src/style.css";
import { supabase, type Event, type Rsvp } from "../lib/supabase";

export default function EventPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [lastResponse, setLastResponse] = useState<"yes" | "no" | "maybe" | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const { data: eventData } = await supabase.from("events").select().eq("id", id).single();
      const { data: rsvpData } = await supabase.from("rsvps").select().eq("event_id", id);
      setEvent(eventData);
      setRsvps(rsvpData ?? []);
      setLoading(false);
    }
    load();
  }, [id]);

  const respond = async (response: "yes" | "no" | "maybe") => {
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.from("rsvps").insert([{ event_id: id, name: name.trim(), response }]);
    setSubmitting(false);
    if (error) { setError(error.message); return; }
    setLastResponse(response);
    setSubmitted(true);
    setRsvps((prev) => [...prev, { id: "", event_id: id!, name: name.trim(), response, created_at: "" }]);
  };

  if (loading) return <div className="container"><p>loading...</p></div>;
  if (!event) return <div className="container"><p>event not found.</p></div>;

  const eventDate = new Date(event.date);
  const fmt = eventDate.toLocaleString("en-US", {
    weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit",
  });

  const yes = rsvps.filter((r) => r.response === "yes");
  const maybe = rsvps.filter((r) => r.response === "maybe");
  const no = rsvps.filter((r) => r.response === "no");

  return (
    <div className="container">
      <div className="event-header">
        <h1>{event.title}</h1>
        <p className="meta">{fmt}</p>
        <p className="meta">{event.location}</p>
      </div>

      <p className="description">{event.description}</p>

      <div className="date-picker-wrapper" style={{ marginTop: "16px" }}>
        <DayPicker
          mode="single"
          selected={eventDate}
          month={eventDate}
          disableNavigation
          disabled
        />
      </div>

      {!submitted ? (
        <div className="rsvp-form">
          <label>your name</label>
          <input placeholder="name" value={name} onChange={(e) => setName(e.target.value)} />
          {error && <p className="error">{error}</p>}
          <div className="response-buttons">
            <button className="yes" onClick={() => respond("yes")} disabled={submitting || !name.trim()}>yes</button>
            <button className="maybe" onClick={() => respond("maybe")} disabled={submitting || !name.trim()}>maybe</button>
            <button className="no" onClick={() => respond("no")} disabled={submitting || !name.trim()}>no</button>
          </div>
        </div>
      ) : (
        <div className={`thanks ${lastResponse === "yes" ? "thanks-yes" : ""}`}>
          {lastResponse === "yes" && <span className="party">🎉</span>}
          {lastResponse === "yes" ? "you're in! see you there." : lastResponse === "maybe" ? "noted — hope you can make it." : "got it, no worries."}
        </div>
      )}

      {rsvps.length > 0 && (
        <div className="rsvp-list">
          {yes.length > 0 && (
            <div className="rsvp-row">
              <span className="tag yes">yes ({yes.length})</span>
              <span>{yes.map((r) => r.name).join(", ")}</span>
            </div>
          )}
          {maybe.length > 0 && (
            <div className="rsvp-row">
              <span className="tag maybe">maybe ({maybe.length})</span>
              <span>{maybe.map((r) => r.name).join(", ")}</span>
            </div>
          )}
          {no.length > 0 && (
            <div className="rsvp-row">
              <span className="tag no">no ({no.length})</span>
              <span>{no.map((r) => r.name).join(", ")}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
