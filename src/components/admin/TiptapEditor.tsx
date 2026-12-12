"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import YoutubeExtension from "@tiptap/extension-youtube";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Link2,
  ImagePlus,
  Video,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export type TiptapDoc = Record<string, unknown>;

type Props = {
  value: TiptapDoc;
  onChange: (doc: TiptapDoc) => void;
  placeholder?: string;
};

export function TiptapEditor({
  value,
  onChange,
  placeholder = "Tulis konten artikel di sini...",
}: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [, forceToolbarUpdate] = useReducer((n: number) => n + 1, 0);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { class: "text-sh-purple underline" },
      }),
      ImageExtension.configure({
        HTMLAttributes: { class: "rounded-md border border-sh-border my-4 max-w-full" },
      }),
      YoutubeExtension.configure({
        controls: true,
        HTMLAttributes: { class: "w-full aspect-video rounded-md my-4" },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: value && Object.keys(value).length > 0 ? value : "",
    editorProps: {
      attributes: {
        class:
          "min-h-[280px] px-4 py-3 text-[14px] leading-relaxed text-sh-ink focus:outline-none [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:my-2 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-sh-purple [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-sh-muted [&_pre]:bg-sh-dark [&_pre]:text-sh-purple-light [&_pre]:p-3 [&_pre]:rounded [&_pre]:font-mono [&_pre]:text-xs [&_pre]:my-3",
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getJSON() as TiptapDoc);
    },
    onTransaction: () => {
      forceToolbarUpdate();
    },
  });

  // Sync external locale/article switch into editor
  useEffect(() => {
    if (!editor) return;
    const incoming = JSON.stringify(value ?? {});
    const current = JSON.stringify(editor.getJSON() ?? {});
    if (incoming !== current) {
      editor.commands.setContent(
        value && Object.keys(value).length > 0 ? value : "",
        { emitUpdate: false }
      );
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="min-h-[320px] rounded-[4px] border border-sh-border-strong bg-sh-pajamas p-4 text-[13px] text-sh-muted">
        Memuat editor...
      </div>
    );
  }

  function handleAddLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href ?? "";
    const url = window.prompt("Masukkan URL tautan:", prev);
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().setLink({ href: url.trim() }).run();
  }

  function handleAddYoutube() {
    if (!editor) return;
    const url = window.prompt("Masukkan URL YouTube:");
    if (!url?.trim()) return;
    editor.commands.setYoutubeVideo({ src: url.trim() });
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editor) return;
    if (file.size > 5 * 1024 * 1024) return;

    setUploadingImg(true);
    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1600;
      const ratio = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * ratio);
      canvas.height = Math.round(bitmap.height * ratio);
      const ctx = canvas.getContext("2d");
      let blob: Blob = file;
      if (ctx) {
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        blob = await new Promise<Blob>((res) =>
          canvas.toBlob((b) => res(b ?? file), "image/webp", 0.82)
        );
      }
      bitmap.close();

      const path = `articles/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.webp`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from("media")
        .upload(path, blob, { contentType: "image/webp" });

      if (!error) {
        const {
          data: { publicUrl },
        } = supabase.storage.from("media").getPublicUrl(path);
        editor.chain().focus().setImage({ src: publicUrl }).run();
      }
    } finally {
      setUploadingImg(false);
    }
  }

  const tools = [
    {
      label: "Bold",
      active: editor.isActive("bold"),
      onClick: () => editor.chain().focus().toggleBold().run(),
      icon: Bold,
    },
    {
      label: "Italic",
      active: editor.isActive("italic"),
      onClick: () => editor.chain().focus().toggleItalic().run(),
      icon: Italic,
    },
    {
      label: "H2",
      active: editor.isActive("heading", { level: 2 }),
      onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      icon: Heading2,
    },
    {
      label: "H3",
      active: editor.isActive("heading", { level: 3 }),
      onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      icon: Heading3,
    },
    {
      label: "Bullet List",
      active: editor.isActive("bulletList"),
      onClick: () => editor.chain().focus().toggleBulletList().run(),
      icon: List,
    },
    {
      label: "Ordered List",
      active: editor.isActive("orderedList"),
      onClick: () => editor.chain().focus().toggleOrderedList().run(),
      icon: ListOrdered,
    },
    {
      label: "Quote",
      active: editor.isActive("blockquote"),
      onClick: () => editor.chain().focus().toggleBlockquote().run(),
      icon: Quote,
    },
    {
      label: "Code Block",
      active: editor.isActive("codeBlock"),
      onClick: () => editor.chain().focus().toggleCodeBlock().run(),
      icon: Code,
    },
    {
      label: "Link",
      active: editor.isActive("link"),
      onClick: handleAddLink,
      icon: Link2,
    },
    {
      label: "YouTube",
      active: false,
      onClick: handleAddYoutube,
      icon: Video,
    },
  ];

  return (
    <div className="rounded-[4px] border border-sh-border-strong bg-sh-white overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 border-b border-sh-border bg-sh-pajamas px-2.5 py-2">
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.label}
              type="button"
              title={t.label}
              onClick={t.onClick}
              className={`h-7 w-7 inline-flex items-center justify-center rounded text-xs transition-colors cursor-pointer ${
                t.active
                  ? "bg-sh-dark text-sh-white"
                  : "text-sh-muted hover:bg-sh-white hover:text-sh-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          );
        })}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/webp,image/png,image/jpeg"
          onChange={handleImageUpload}
          className="hidden"
        />
        <button
          type="button"
          title="Sisipkan Gambar WebP"
          disabled={uploadingImg}
          onClick={() => fileInputRef.current?.click()}
          className="h-7 px-2 inline-flex items-center gap-1 rounded text-[11px] font-semibold text-sh-muted hover:bg-sh-white hover:text-sh-ink cursor-pointer disabled:opacity-50"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>{uploadingImg ? "Upload..." : "Gambar"}</span>
        </button>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
