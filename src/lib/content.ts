import "server-only";
import agendaFile from "@/content/agenda.json";
import speakersFile from "@/content/speakers.json";
import archiveFile from "@/content/archive.json";
import {
  agendaSchema,
  speakerSchema,
  archivePhotoSchema,
  type AgendaSession,
  type Speaker,
  type ArchivePhoto,
} from "@/lib/schemas";
import { z } from "zod";

export type ContentKind = "agenda" | "speakers" | "archive";

const speakersSchema = z.array(speakerSchema);
const archiveSchema = z.array(archivePhotoSchema);

function parseOrThrow<T>(schema: z.ZodType<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid content in ${label}: ${result.error.message}`);
  }
  return result.data;
}

export async function getAgenda(): Promise<AgendaSession[]> {
  return parseOrThrow(agendaSchema, agendaFile, "agenda");
}

export async function getSpeakers(): Promise<Speaker[]> {
  return parseOrThrow(speakersSchema, speakersFile, "speakers");
}

export async function getArchivePhotos(): Promise<ArchivePhoto[]> {
  return parseOrThrow(archiveSchema, archiveFile, "archive");
}

export async function getSpeaker(slug: string): Promise<Speaker | undefined> {
  const speakers = await getSpeakers();
  return speakers.find((s) => s.slug === slug);
}

export { hallwayPhotosFrom, stackPhotosFrom } from "@/lib/archive-roles";

export const CONTENT_CACHE_CONTROL =
  "public, max-age=60, s-maxage=300, stale-while-revalidate=86400";
