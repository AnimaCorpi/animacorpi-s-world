import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { X, Search, AlertCircle } from "lucide-react";

export default function GifPicker({ onSelect, onClose }) {
  const [query, setQuery] = useState("");
  const [gifs, setGifs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const debounceRef = useRef(null);

  // Load featured GIFs on mount
  useEffect(() => {
    fetchGifs("");
    return () => clearTimeout(debounceRef.current);
  }, []);

  const fetchGifs = async (q) => {
    setLoading(true);
    setErrorMessage("");
    try {
      const response = await base44.functions.invoke("tenorGifs", { query: q || "" });
      const data = response?.data || {};
      if (data.error) {
        setGifs([]);
        setErrorMessage(data.error);
      } else if (!data.results || data.results.length === 0) {
        setGifs([]);
        setErrorMessage(q ? "No GIFs found for that search." : "No GIFs available right now.");
      } else {
        setGifs(data.results);
      }
    } catch (error) {
      setGifs([]);
      setErrorMessage("GIFs can't load right now. Please try again later.");
    }
    setLoading(false);
  };

  const handleInput = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchGifs(val), 400);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-start sm:absolute sm:inset-auto sm:bottom-full sm:mb-2 sm:left-0 sm:w-96" onClick={onClose}>
    <div className="w-full sm:w-auto bg-popover border border-border rounded-t-2xl sm:rounded-xl shadow-xl p-3 max-h-[70vh] sm:max-h-none flex flex-col" onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-foreground">Search GIFs</span>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="relative mb-3">
        <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={handleInput}
          placeholder="Search GIFs..."
          className="pl-8"
          autoFocus
        />
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin" />
        </div>
      ) : errorMessage ? (
        <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/50 p-3 text-sm text-muted-foreground">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1 overflow-y-auto flex-1" style={{maxHeight: '50vh'}}>
          {gifs.map((gif) => (
            <button
              key={gif.id}
              onClick={() => { onSelect(gif.url); onClose(); }}
              className="rounded overflow-hidden hover:opacity-80 transition-opacity"
            >
              <img src={gif.url} alt={gif.description} className="w-full h-20 object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <p className="text-[10px] text-muted-foreground mt-2 text-center">Powered by Tenor</p>
    </div>
    </div>
  );
}