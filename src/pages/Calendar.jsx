import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import '@fullcalendar/common/main.css';
import '@fullcalendar/daygrid/main.css';
import '@fullcalendar/timegrid/main.css'; // Jika pakai timeGrid view

import axios from "axios";
import { useAuth } from "../context/AuthContext"; // ganti sesuai path AuthContext kamu

export default function TaskCalendar() {
  const [events, setEvents] = useState([]);
  const { token } = useAuth(); // ambil token dari context

  useEffect(() => {
    if (!token) return; // kalau belum login, jangan fetch

    axios.get("http://localhost:3000/tasks", {
      headers: {
        Authorization: `Bearer ${token}`, // tambahkan header
      },
    })
    .then((res) => {
      const mappedEvents = res.data.map((task) => ({
        id: task.id,
        title: task.title,
        date: task.deadline, // pastikan ini format tanggal yang valid
      }));
      setEvents(mappedEvents);
    })
    .catch((err) => {
      console.error("Failed to fetch tasks:", err);
    });
  }, [token]);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Task Calendar</h1>
      <FullCalendar
        plugins={[dayGridPlugin]}
        initialView="dayGridMonth"
        events={events}
        height="auto"
      />
    </div>
  );
}
