import { NextResponse } from "next/server";
import { getSuiClient } from "@/lib/sui/client";
import { PACKAGE_ID } from "@/app/config";

const MEMORY_MODULE = "memory";
const AUTOMATION_MODULE = "automation";
const EVENTS_LIMIT = 8;

type ParsedEvent = {
  id: string;
  type: string;
  timestampMs?: string;
  parsedJson?: Record<string, unknown>;
};

function mapEvent(event: ParsedEvent) {
  return {
    id: event.id,
    type: event.type,
    timestamp: event.timestampMs ? Number(event.timestampMs) : Date.now(),
    payload: event.parsedJson ?? {},
  };
}

export async function GET() {
  try {
    const client = getSuiClient();

    const [memoryEvents, automationEvents] = await Promise.all([
      client.queryEvents({
        query: {
          MoveModule: {
            package: PACKAGE_ID,
            module: MEMORY_MODULE,
          },
        },
        limit: EVENTS_LIMIT,
        order: "descending",
      }),
      client.queryEvents({
        query: {
          MoveModule: {
            package: PACKAGE_ID,
            module: AUTOMATION_MODULE,
          },
        },
        limit: EVENTS_LIMIT,
        order: "descending",
      }),
    ]);

    return NextResponse.json({
      memories: memoryEvents.data.map(mapEvent),
      automations: automationEvents.data.map(mapEvent),
    });
  } catch (error) {
    console.error("Failed to fetch Sui feed", error);
    return NextResponse.json(
      { error: "Unable to fetch Sui feed" },
      { status: 500 },
    );
  }
}
