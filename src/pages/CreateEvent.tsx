import { useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/src/style.css";
import { supabase } from "../lib/supabase";
import { format } from "date-fns";

export default function CreateEvent() {
  const [form, setForm] = useState({ title: "", description: "", location: "" });
  const [selectedDay, setSelectedDay] = useState<Date | undefined>();
  const [time, setTime] = useState("18:00");
  const [link, setLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDay) { setError("pick a date"); return; }
    setLoading(true);
    setError(null);

    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date(selectedDay);
    date.setHours(hours, minutes, 0, 0);

    const { data, error } = await supabase
      .from("events")
      .insert([{ ...form, date: date.toISOString() }])
      .select()
      .single();

    setLoading(false);
    if (error) { setError(error.message); return; }
    setLink(`${window.location.origin}/event/${data.id}`);
  };

  const copy = () => { if (link) navigator.clipboard.writeText(link); };

  return (
    <div className="container">
      <h1>chalo</h1>
      <p className="subtitle">create an event, share the link</p>

      {!link ? (
        <form onSubmit={handleSubmit}>
          <label>event name</label>
          <input required placeholder="rooftop night" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />

          <label>description</label>
          <textarea required placeholder="what's the vibe" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

          <label>location</label>
          <input required placeholder="my place, hub 809" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />

          <label>date</label>
          <div className="date-picker-wrapper">
            <DayPicker
              mode="single"
              selected={selectedDay}
              onSelect={setSelectedDay}
              disabled={{ before: new Date() }}
            />
          </div>

          <label>time</label>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />

          {selectedDay && (
            <p style={{ fontSize: "12px", color: "#666", marginTop: "8px" }}>
              {format(selectedDay, "EEEE, MMMM d")} at {time}
            </p>
          )}

          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={loading}>{loading ? "creating..." : "create link"}</button>
        </form>
      ) : (
        <div className="link-box">
          <p>your link is ready — share it</p>
          <div className="link-row">
            <span className="link-text">{link}</span>
            <button onClick={copy}>copy</button>
          </div>
          <button className="secondary" onClick={() => { setLink(null); setForm({ title: "", description: "", location: "" }); setSelectedDay(undefined); }}>
            create another
          </button>
        </div>
      )}
    </div>
  );
}
