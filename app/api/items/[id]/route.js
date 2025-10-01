import { connectDB } from "@/lib/db";
import Item from "@/models/Item";
import mongoose from "mongoose";

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function GET(_req, { params }) {
  const { id } = params;
  if (!isValidId(id)) return new Response("Invalid ID", { status: 400 });
  await connectDB();
  const item = await Item.findById(id).lean();
  if (!item) return new Response("Not found", { status: 404 });
  return Response.json(item);
}

export async function PUT(request, { params }) {
  const { id } = params;
  if (!isValidId(id)) return new Response("Invalid ID", { status: 400 });
  const body = await request.json();
  const patch = {};
  if (typeof body.title === "string") patch.title = body.title.trim();
  if (typeof body.note === "string") patch.note = body.note;

  await connectDB();
  const updated = await Item.findByIdAndUpdate(id, patch, {
    new: true,
    runValidators: true
  }).lean();

  if (!updated) return new Response("Not found", { status: 404 });
  return Response.json(updated);
}

export async function DELETE(_req, { params }) {
  const { id } = params;
  if (!isValidId(id)) return new Response("Invalid ID", { status: 400 });
  await connectDB();
  const deleted = await Item.findByIdAndDelete(id).lean();
  if (!deleted) return new Response("Not found", { status: 404 });
  return new Response(null, { status: 204 });
}
