"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function MaterialForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<"VIDEO" | "DOCUMENT" | "ARTICLE">("VIDEO");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [body, setBody] = useState("");
  const [duration, setDuration] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [fileName, setFileName] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setMessage(null);

    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("title", title);
      fd.append("description", description);
      fd.append("externalUrl", externalUrl);
      fd.append("body", body);
      fd.append("durationMinutes", duration);
      fd.append("sortOrder", sortOrder);
      const file = fileRef.current?.files?.[0];
      if (file) fd.append("file", file);

      const response = await fetch("/api/admin/materials", {
        method: "POST",
        body: fd,
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setState("error");
        setMessage(data.error ?? "Could not save the material.");
        return;
      }

      setState("done");
      setMessage("Material uploaded.");
      setTitle("");
      setDescription("");
      setExternalUrl("");
      setBody("");
      setDuration("");
      setFileName(null);
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={submit} className="card p-6">
      <h2 className="text-base font-semibold text-ink">Upload material</h2>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        Videos and documents are stored on the server and served only to users with
        course access.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="material-type">
            Type
          </label>
          <select
            id="material-type"
            className="input"
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
          >
            <option value="VIDEO">Video lesson</option>
            <option value="DOCUMENT">Document / PDF</option>
            <option value="ARTICLE">Written lesson</option>
          </select>
        </div>

        <div>
          <label className="label" htmlFor="material-sort">
            Sort order
          </label>
          <input
            id="material-sort"
            type="number"
            min={0}
            className="input"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="material-title">
            Title
          </label>
          <input
            id="material-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Lesson 04 — Reading a job ad"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="material-desc">
            Short description
          </label>
          <input
            id="material-desc"
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What the candidate will learn"
          />
        </div>

        {(type === "VIDEO" || type === "DOCUMENT") && (
          <div className="sm:col-span-2">
            <span className="label">File</span>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-white p-4 hover:border-gold-deep/60">
              <span className="flex items-center gap-3">
                <Icon name="upload" className="h-5 w-5 text-gold-deep" />
                <span className="text-sm text-ink">
                  {fileName ?? "Choose a file"}
                </span>
              </span>
              <span className="text-[0.65rem] uppercase tracking-[0.12em] text-ink-soft">
                Browse
              </span>
              <input
                ref={fileRef}
                type="file"
                className="sr-only"
                accept={type === "VIDEO" ? ".mp4,.webm,.mov,.m4v" : ".pdf,.docx,.doc,.xlsx,.xls,.pptx,.ppt,.csv,.txt"}
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
              />
            </label>
            <p className="mt-1 text-[0.65rem] text-ink-soft/70">
              {type === "VIDEO" ? "MP4, WebM or MOV up to 300 MB" : "PDF, Office or CSV up to 300 MB"}
            </p>
          </div>
        )}

        {type === "VIDEO" && (
          <div>
            <label className="label" htmlFor="material-duration">
              Duration (minutes)
            </label>
            <input
              id="material-duration"
              type="number"
              min={0}
              className="input"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="12"
            />
          </div>
        )}

        {type === "VIDEO" && (
          <div>
            <label className="label" htmlFor="material-external">
              Or external URL
            </label>
            <input
              id="material-external"
              className="input"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=…"
            />
          </div>
        )}

        {type === "ARTICLE" && (
          <div className="sm:col-span-2">
            <label className="label" htmlFor="material-body">
              Lesson text
            </label>
            <textarea
              id="material-body"
              className="input"
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write the lesson content…"
            />
          </div>
        )}
      </div>

      {message && (
        <div
          className={`mt-4 flex items-start gap-2 rounded-xl px-4 py-3 text-xs ${
            state === "error" ? "bg-red-50 text-danger" : "bg-emerald-50 text-emerald"
          }`}
        >
          <Icon
            name={state === "error" ? "alert-circle" : "check-circle"}
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          {message}
        </div>
      )}

      <button type="submit" className="btn btn-primary mt-5" disabled={state === "loading"}>
        {state === "loading" ? (
          <>
            <Icon name="refresh" className="h-4 w-4 animate-spin" />
            Uploading…
          </>
        ) : (
          <>
            <Icon name="plus" className="h-4 w-4" />
            Add material
          </>
        )}
      </button>
    </form>
  );
}
