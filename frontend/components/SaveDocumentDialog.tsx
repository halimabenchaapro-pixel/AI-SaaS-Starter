"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save } from "lucide-react";
import api from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";

interface SaveDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inputText: string;
  outputText: string;
  action: string;
  tone?: string;
}

export function SaveDocumentDialog({
  open,
  onOpenChange,
  inputText,
  outputText,
  action,
  tone,
}: SaveDocumentDialogProps) {
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const queryClient = useQueryClient();

  const handleSave = async () => {
    if (!title.trim()) {
      setError("Please enter a title");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await api.post("/documents", {
        title: title.trim(),
        input_text: inputText,
        output_text: outputText,
        action,
        tone: tone || null,
      });
      queryClient.invalidateQueries({ queryKey: ["savedDocuments"] });
      setTitle("");
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to save document");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save Document</DialogTitle>
          <DialogDescription>
            Give your document a title to save it for later.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Input
              placeholder="Enter a title..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
              }}
              autoFocus
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              {action}
            </Badge>
            {tone && (
              <Badge variant="outline" className="capitalize">
                {tone}
              </Badge>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            {outputText.slice(0, 150)}
            {outputText.length > 150 ? "..." : ""}
          </p>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !title.trim()}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
