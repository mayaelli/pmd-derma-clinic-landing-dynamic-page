export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const timeMin = searchParams.get("timeMin");
  const timeMax = searchParams.get("timeMax");

  if (!timeMin || !timeMax) {
    return NextResponse.json({ events: [] });
  }

  try {
    const supabase = await createClient();

    const startDate = timeMin.split("T")[0];
    const endDate = timeMax.split("T")[0];

    const { data, error } = await supabase
      .from("surgery_schedule")
      .select("id, title, event_date, event_time, type")
      .gte("event_date", startDate)
      .lte("event_date", endDate)
      .order("event_date", { ascending: true })
      .order("event_time", { ascending: true });

    if (error) throw error;

    const events = (data || []).map((row) => ({
      id: row.id,
      date: row.event_date,
      title: row.title,
      time: row.event_time,
      type: row.type ?? "surgery",
    }));

    return NextResponse.json({ events });
  } catch (err: any) {
    console.error("surgery-schedule fetch error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
