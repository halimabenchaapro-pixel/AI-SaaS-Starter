"use client";

import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { SavedDocument, SavedDocumentsResponse } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Pencil,
  Expand,
  Clock,
  Eye,
  Edit3,
  X,
  Check,
  Loader2,
} from "lucide-react";

const PAGE_SIZE = 12;

const actionIcons: Record<string, React.ReactNode> = {
  summarize: <FileText className="h-3 w-3" />,
  rewrite: <Pencil className="h-3 w-3" />,
  expand: <Expand className="h-3 w-3" />,
};

export default function HistoryPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selectedDoc, setSelectedDoc] = useState<SavedDocument | null>(null);
  const [deleteDoc, setDeleteDoc] = useState<SavedDocument | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [deleting, setDeleting] = useState(false);
  const queryClient = useQueryClient();

  // Debounce search
  const handleSearch = useCallback(
    (value: string) => {
      setSearch(value);
      const timer = setTimeout(() => {
        setDebouncedSearch(value);
        setPage(0);
      }, 300);
      return () => clearTimeout(timer);
    },
    []
  );

  const { data, isLoading } = useQuery<SavedDocumentsResponse>({
    queryKey: ["savedDocuments", debouncedSearch, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      params.set("offset", String(page * PAGE_SIZE));
      params.set("limit", String(PAGE_SIZE));
      const { data } = await api.get(`/documents?${params.toString()}`);
      return data;
    },
    staleTime: 1000 * 60 * 5,
  });

  const documents = data?.documents || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const handleDelete = async () => {
    if (!deleteDoc) return;
    setDeleting(true);
    try {
      await api.delete(`/documents/${deleteDoc.id}`);
      queryClient.invalidateQueries({ queryKey: ["savedDocuments"] });
      setDeleteDoc(null);
    } catch {
      // silent fail
    } finally {
      setDeleting(false);
    }
  };

  const handleEditTitle = async (docId: string) => {
    if (!editTitle.trim()) return;
    try {
      await api.put(`/documents/${docId}`, { title: editTitle.trim() });
      queryClient.invalidateQueries({ queryKey: ["savedDocuments"] });
      setEditingId(null);
    } catch {
      // silent fail
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Document History</h1>
        <p className="text-muted-foreground">
          Browse and manage your saved AI-generated documents.
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by title..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Document Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-5">
                <div className="space-y-3">
                  <div className="h-5 w-3/4 rounded bg-muted" />
                  <div className="h-3 w-1/4 rounded bg-muted" />
                  <div className="h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-5/6 rounded bg-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : documents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Clock className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No documents yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {debouncedSearch
                ? "No documents match your search."
                : "Save your AI-generated results from the Dashboard to see them here."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <Card
                key={doc.id}
                className="group cursor-pointer transition-shadow hover:shadow-md"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    {editingId === doc.id ? (
                      <div className="flex items-center gap-1 flex-1">
                        <Input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleEditTitle(doc.id);
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          className="h-7 text-sm"
                          autoFocus
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => handleEditTitle(doc.id)}
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => setEditingId(null)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <h3
                        className="font-medium truncate flex-1"
                        title={doc.title}
                      >
                        {doc.title}
                      </h3>
                    )}

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(doc.id);
                          setEditTitle(doc.title);
                        }}
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteDoc(doc);
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    <Badge
                      variant="secondary"
                      className="text-xs capitalize gap-1"
                    >
                      {actionIcons[doc.action]}
                      {doc.action}
                    </Badge>
                    {doc.tone && (
                      <Badge
                        variant="outline"
                        className="text-xs capitalize"
                      >
                        {doc.tone}
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground mt-3 line-clamp-3">
                    {doc.output_text}
                  </p>

                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(doc.created_at)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => setSelectedDoc(doc)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {page * PAGE_SIZE + 1}-
                {Math.min((page + 1) * PAGE_SIZE, total)} of {total}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* View Document Dialog */}
      <Dialog
        open={!!selectedDoc}
        onOpenChange={(open) => !open && setSelectedDoc(null)}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedDoc && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedDoc.title}</DialogTitle>
                <DialogDescription>
                  <span className="flex items-center gap-2 mt-1">
                    <Badge
                      variant="secondary"
                      className="text-xs capitalize gap-1"
                    >
                      {actionIcons[selectedDoc.action]}
                      {selectedDoc.action}
                    </Badge>
                    {selectedDoc.tone && (
                      <Badge
                        variant="outline"
                        className="text-xs capitalize"
                      >
                        {selectedDoc.tone}
                      </Badge>
                    )}
                    <span className="text-xs">
                      {formatDate(selectedDoc.created_at)}
                    </span>
                  </span>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2">Input</h4>
                  <div className="rounded-md bg-muted p-3 text-sm whitespace-pre-wrap max-h-[200px] overflow-y-auto">
                    {selectedDoc.input_text}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-2">Output</h4>
                  <div className="rounded-md bg-muted p-3 text-sm whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                    {selectedDoc.output_text}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteDoc}
        onOpenChange={(open) => !open && setDeleteDoc(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Document</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{deleteDoc?.title}&quot;?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDoc(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
