"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import {
  FileText,
  Pencil,
  Expand,
  Loader2,
  Copy,
  Check,
  RotateCcw,
  Save,
  SpellCheck,
  Languages,
  Palette,
  Sparkles,
  List,
  Heading,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { SaveDocumentDialog } from "@/components/SaveDocumentDialog";

interface AiToolPanelProps {
  onLimitReached: () => void;
}

type Action =
  | "summarize"
  | "rewrite"
  | "expand"
  | "grammar"
  | "translate"
  | "change_tone"
  | "generate"
  | "key_points"
  | "headline";

type Tone = "professional" | "casual" | "concise";

const actions: { value: Action; label: string; icon: React.ReactNode }[] = [
  { value: "summarize", label: "Summarize", icon: <FileText className="h-4 w-4" /> },
  { value: "rewrite", label: "Rewrite", icon: <Pencil className="h-4 w-4" /> },
  { value: "expand", label: "Expand", icon: <Expand className="h-4 w-4" /> },
  { value: "grammar", label: "Grammar", icon: <SpellCheck className="h-4 w-4" /> },
  { value: "translate", label: "Translate", icon: <Languages className="h-4 w-4" /> },
  { value: "change_tone", label: "Change Tone", icon: <Palette className="h-4 w-4" /> },
  { value: "generate", label: "Generate", icon: <Sparkles className="h-4 w-4" /> },
  { value: "key_points", label: "Key Points", icon: <List className="h-4 w-4" /> },
  { value: "headline", label: "Headlines", icon: <Heading className="h-4 w-4" /> },
];

const languages = [
  "English",
  "Spanish",
  "French",
  "German",
  "Arabic",
  "Chinese",
  "Japanese",
  "Portuguese",
  "Russian",
  "Hindi",
  "Korean",
  "Italian",
  "Dutch",
  "Turkish",
];

export function AiToolPanel({ onLimitReached }: AiToolPanelProps) {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [action, setAction] = useState<Action>("summarize");
  const [tone, setTone] = useState<Tone | undefined>(undefined);
  const [targetLanguage, setTargetLanguage] = useState("English");
  const [copied, setCopied] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const handleSubmit = useCallback(async () => {
    if (!inputText.trim() || isLoading) return;

    setOutputText("");
    setIsLoading(true);

    try {
      const body: Record<string, unknown> = { text: inputText, action, tone };
      if (action === "translate") {
        body.target_language = targetLanguage;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/ai/generate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(body),
        }
      );

      if (response.status === 429) {
        onLimitReached();
        setIsLoading(false);
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.detail || "Request failed");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No reader");

      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.error) {
                throw new Error(data.error);
              }
              if (data.chunk) {
                fullText += data.chunk;
                setOutputText(fullText);
              }
              if (data.done) {
                queryClient.invalidateQueries({ queryKey: ["usage"] });
              }
            } catch {
              // Skip malformed JSON
            }
          }
        }
      }
    } catch (err: any) {
      setOutputText(err?.message || "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [inputText, action, tone, targetLanguage, isLoading, onLimitReached, queryClient]);

  const handleCopy = () => {
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setInputText("");
    setOutputText("");
  };

  const currentAction = actions.find((a) => a.value === action);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">Input</h3>
          <Button variant="ghost" size="sm" onClick={handleClear}>
            <RotateCcw className="h-3 w-3 mr-1" />
            Clear
          </Button>
        </div>
        <Textarea
          placeholder={
            action === "generate"
              ? "Enter a topic or prompt to generate content..."
              : "Paste your text here..."
          }
          className="min-h-[300px] resize-none"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          {actions.map((a) => (
            <Button
              key={a.value}
              variant={action === a.value ? "default" : "outline"}
              size="sm"
              onClick={() => setAction(a.value)}
            >
              {a.icon}
              <span className="ml-1">{a.label}</span>
            </Button>
          ))}
        </div>

        {/* Options Row */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Tone Selector — shown for most actions */}
          {action !== "grammar" && action !== "translate" && action !== "key_points" && action !== "headline" && (
            <>
              <span className="text-sm text-muted-foreground">Tone:</span>
              <Select
                value={tone || ""}
                onValueChange={(v) => setTone(v as Tone || undefined)}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Default" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="concise">Concise</SelectItem>
                </SelectContent>
              </Select>
            </>
          )}

          {/* Language Selector — shown only for translate */}
          {action === "translate" && (
            <>
              <span className="text-sm text-muted-foreground">To:</span>
              <Select
                value={targetLanguage}
                onValueChange={setTargetLanguage}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang} value={lang}>
                      {lang}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          )}
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={!inputText.trim() || isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              {currentAction?.icon}
              <span className="ml-2">{currentAction?.label}</span>
            </>
          )}
        </Button>
      </div>

      {/* Output Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">Output</h3>
          {outputText && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSaveDialogOpen(true)}
                disabled={isLoading}
              >
                <Save className="h-3 w-3 mr-1" />
                Save
              </Button>
              <Button variant="ghost" size="sm" onClick={handleCopy}>
                {copied ? (
                  <Check className="h-3 w-3 mr-1" />
                ) : (
                  <Copy className="h-3 w-3 mr-1" />
                )}
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
          )}
        </div>
        <Card className="min-h-[300px]">
          <CardContent className="p-4">
            {isLoading && !outputText ? (
              <div className="space-y-3">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-4 w-full animate-pulse rounded bg-muted" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
              </div>
            ) : outputText ? (
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {outputText}
                {isLoading && (
                  <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-0.5" />
                )}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                Your AI-transformed text will appear here...
              </p>
            )}
          </CardContent>
        </Card>
      </div>
      <SaveDocumentDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        inputText={inputText}
        outputText={outputText}
        action={action}
        tone={tone}
      />
    </div>
  );
}
