"use client";

import { useState, useRef } from "react";
import { usePiecesJointes } from "../hooks/usePiecesJointes";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Paperclip,
  Download,
  Loader2,
  Upload,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { getUrlSigneePieceJointe, ajouterPieceJointeApi, supprimerPieceJointeApi } from "../api";
import type { EntityId } from "@/types";

const MAX_TAILLE = 10 * 1024 * 1024; // 10 MB
const MAX_FICHIERS = 5;
const TYPES_ACCEPTES = ["application/pdf", "image/png", "image/jpeg", "text/plain"];
const ACCEPT_ATTR = ".pdf,.png,.jpg,.jpeg,.txt";

function formatTaille(octets: number): string {
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${(octets / 1024).toFixed(1)} Ko`;
  return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
}

interface FichierEnCours {
  nom: string;
  progression: number;
}

interface PiecesJointesListeProps {
  ticketId: EntityId;
  readonly?: boolean;
  canDelete?: boolean;
}

export function PiecesJointesListe({
  ticketId,
  readonly = false,
  canDelete = false,
}: PiecesJointesListeProps) {
  const { data: pieces, isLoading, refetch } = usePiecesJointes(ticketId);
  const [envoi, setEnvoi] = useState<FichierEnCours | null>(null);
  const [erreurUpload, setErreurUpload] = useState<string | null>(null);
  const [succesUpload, setSuccesUpload] = useState<string | null>(null);
  const [telechargementId, setTelechargementId] = useState<EntityId | null>(null);
  const [suppressionId, setSuppressionId] = useState<EntityId | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFichiers = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErreurUpload(null);
    setSuccesUpload(null);

    const totalActuel = pieces?.length ?? 0;
    const fichiersArray = Array.from(files);

    if (totalActuel + fichiersArray.length > MAX_FICHIERS) {
      setErreurUpload(`Maximum ${MAX_FICHIERS} pièces jointes par ticket.`);
      return;
    }

    for (const fichier of fichiersArray) {
      if (fichier.size > MAX_TAILLE) {
        setErreurUpload(`"${fichier.name}" dépasse la taille maximale de 10 Mo.`);
        continue;
      }
      if (!TYPES_ACCEPTES.includes(fichier.type)) {
        setErreurUpload(`"${fichier.name}" : type de fichier non accepté (PDF, PNG, JPEG, TXT).`);
        continue;
      }

      try {
        setEnvoi({ nom: fichier.name, progression: 35 });
        await ajouterPieceJointeApi(ticketId, fichier);
        setEnvoi({ nom: fichier.name, progression: 100 });
        await refetch();
        setSuccesUpload(`"${fichier.name}" ajouté avec succès.`);
      } catch (err) {
        setErreurUpload(
          err instanceof Error ? err.message : `Erreur lors de l'envoi de "${fichier.name}".`,
        );
      } finally {
        setEnvoi(null);
      }
    }

    if (inputRef.current) inputRef.current.value = "";
  };

  const telecharger = async (piece: { id: EntityId; nomFichier: string }) => {
    setTelechargementId(piece.id);
    setErreurUpload(null);
    try {
      const url = await getUrlSigneePieceJointe(ticketId, piece.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setErreurUpload(
        err instanceof Error ? err.message : "Impossible de télécharger la pièce jointe.",
      );
    } finally {
      setTelechargementId(null);
    }
  };

  const supprimer = async (piece: { id: EntityId; nomFichier: string }) => {
    setSuppressionId(piece.id);
    setErreurUpload(null);
    setSuccesUpload(null);
    try {
      await supprimerPieceJointeApi(ticketId, piece.id);
      await refetch();
      setSuccesUpload(`"${piece.nomFichier}" supprimé.`);
    } catch (err) {
      setErreurUpload(
        err instanceof Error ? err.message : "Impossible de supprimer la pièce jointe.",
      );
    } finally {
      setSuppressionId(null);
    }
  };

  if (isLoading) {
    return (
      <div role="status" aria-busy="true" className="animate-pulse space-y-2">
        {[1, 2].map((i) => (
          <div key={i} className="h-10 rounded bg-slate-200" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {erreurUpload && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {erreurUpload}
        </div>
      )}

      {succesUpload && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {succesUpload}
        </div>
      )}

      {/* Zone d'upload */}
      {!readonly && (
        <div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT_ATTR}
            multiple
            className="sr-only"
            id="upload-pieces-jointes"
            aria-label="Ajouter des pièces jointes"
            onChange={(e) => void handleFichiers(e.target.files)}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            asChild
            className="cursor-pointer gap-2"
            disabled={!!envoi}
          >
            <label htmlFor="upload-pieces-jointes">
              <Upload className="h-4 w-4" aria-hidden="true" />
              Ajouter un fichier
            </label>
          </Button>
          <p className="mt-1 text-xs text-slate-500">
            PDF, PNG, JPEG ou TXT — 10 Mo max — {MAX_FICHIERS} fichiers max par ticket.
          </p>
        </div>
      )}

      {/* Progression d'upload */}
      {envoi && (
        <div className="space-y-1 rounded-md border border-blue-200 bg-blue-50 p-3">
          <div className="flex items-center justify-between text-sm text-blue-700">
            <span className="truncate font-medium">{envoi.nom}</span>
            <span className="ml-2 shrink-0">{envoi.progression} %</span>
          </div>
          <Progress value={envoi.progression} className="h-2" />
        </div>
      )}

      {/* Liste des pièces jointes */}
      {!pieces || pieces.length === 0 ? (
        <p className="text-sm text-slate-500 italic">Aucune pièce jointe.</p>
      ) : (
        <ul className="space-y-2" aria-label="Pièces jointes">
          {pieces.map((piece) => (
            <li
              key={String(piece.id)}
              className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50/50 p-3"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <Paperclip className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                <div className="truncate">
                  <p className="truncate text-sm font-medium text-slate-800">{piece.nomFichier}</p>
                  <p className="text-xs text-slate-500">{formatTaille(piece.taille)}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void telecharger(piece)}
                  disabled={telechargementId === piece.id}
                  className="gap-1.5 text-xs text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                  aria-label={`Télécharger la pièce jointe ${piece.nomFichier}`}
                >
                  {telechargementId === piece.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  Consulter
                </Button>
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void supprimer(piece)}
                    disabled={suppressionId === piece.id}
                    className="gap-1 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                    aria-label={`Supprimer la pièce jointe ${piece.nomFichier}`}
                  >
                    {suppressionId === piece.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
