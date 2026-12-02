"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTicket } from "../hooks/useTickets";
import { useUpdateTicket, useDeleteTicket } from "../hooks/useTicketActions";
import { DeclarationTicketSchema, type DeclarationTicketValues, CATEGORIES } from "../schemas";
import { BadgeEtat } from "@/components/BadgeEtat";
import { TimelineHistorique } from "./TimelineHistorique";
import { PiecesJointesListe } from "./PiecesJointesListe";
import { formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Calendar,
  Clock,
  AlertCircle,
  RefreshCw,
  Tag,
  User,
  Wrench,
  Pencil,
  Trash2,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import type { EntityId, RoleUtilisateur } from "@/types";

interface DetailTicketProps {
  id: EntityId;
  actionsPanel?: React.ReactNode;
  retourHref?: string;
  role?: RoleUtilisateur;
}

const CATEGORIE_LABELS: Record<string, string> = {
  matériel: "Matériel",
  logiciel: "Logiciel",
  réseau: "Réseau",
  accès: "Accès",
  autre: "Autre",
};

export function DetailTicket({
  id,
  actionsPanel,
  retourHref = "/mes-tickets",
  role = "UTILISATEUR",
}: DetailTicketProps) {
  const router = useRouter();
  const { data: ticket, isLoading, isError, error, refetch } = useTicket(id);
  const updateMutation = useUpdateTicket(id);
  const deleteMutation = useDeleteTicket();

  const [modalEditionOuvert, setModalEditionOuvert] = useState(false);
  const [modalSuppressionOuvert, setModalSuppressionOuvert] = useState(false);
  const [messageSucces, setMessageSucces] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DeclarationTicketValues>({
    resolver: zodResolver(DeclarationTicketSchema),
  });

  if (isLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Chargement du ticket"
        className="mx-auto max-w-5xl animate-pulse space-y-6"
      >
        <div className="bg-muted h-6 w-32 rounded" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="border-border bg-card space-y-4 rounded-lg border p-6 lg:col-span-3">
            <div className="flex gap-2">
              <div className="bg-muted h-6 w-20 rounded" />
              <div className="bg-muted h-6 w-16 rounded" />
            </div>
            <div className="bg-muted h-8 w-2/3 rounded" />
            <div className="bg-muted h-20 rounded" />
          </div>
          <div className="border-border bg-card h-48 rounded-lg border p-6 lg:col-span-2">
            <div className="bg-muted mb-4 h-4 w-24 rounded" />
            <div className="space-y-3">
              <div className="bg-muted h-4 w-full rounded" />
              <div className="bg-muted h-4 w-3/4 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !ticket) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 py-12 text-center" role="alert">
        <div className="text-destructive flex justify-center">
          <AlertCircle className="h-12 w-12" aria-hidden="true" />
        </div>
        <h1 className="text-foreground text-xl font-bold">Ticket introuvable</h1>
        <p className="text-muted-foreground text-sm">
          {error instanceof Error
            ? error.message
            : "Le ticket demandé n'existe pas ou a été déplacé."}
        </p>
        <div className="flex justify-center gap-3">
          <Button variant="outline" asChild>
            <Link href={retourHref} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Retour
            </Link>
          </Button>
          <Button onClick={() => void refetch()} className="gap-2">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  const peutModifier =
    (role === "UTILISATEUR" && ticket.etat === "OUVERT") ||
    (role === "ADMINISTRATEUR" && ticket.etat !== "CLOS");
  const peutSupprimer =
    (role === "UTILISATEUR" && ticket.etat === "OUVERT") || role === "ADMINISTRATEUR";

  const ouvrirModalEdition = () => {
    reset({
      titre: ticket.titre,
      description: ticket.description,
      categorie: ticket.categorie,
    });
    setMessageSucces(null);
    setModalEditionOuvert(true);
  };

  const onSubmitEdition = async (values: DeclarationTicketValues) => {
    try {
      await updateMutation.mutateAsync(values);
      setModalEditionOuvert(false);
      setMessageSucces("Ticket mis à jour avec succès.");
      router.refresh();
    } catch {
      // affiché via updateMutation.isError
    }
  };

  const handleSupprimer = async () => {
    try {
      await deleteMutation.mutateAsync(ticket.id);
      setModalSuppressionOuvert(false);
      router.push(retourHref);
      router.refresh();
    } catch {
      // affiché via deleteMutation.isError
    }
  };

  const idCourt = String(ticket.id).length > 8 ? String(ticket.id).slice(-6) : ticket.id;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Barre supérieure : retour + actions CRUD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="text-muted-foreground hover:text-foreground"
        >
          <Link href={retourHref} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Retour à la liste
          </Link>
        </Button>

        {(peutModifier || peutSupprimer) && (
          <div className="flex items-center gap-2">
            {peutModifier && (
              <Button variant="outline" size="sm" onClick={ouvrirModalEdition} className="gap-1.5">
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Modifier
              </Button>
            )}
            {peutSupprimer && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setModalSuppressionOuvert(true)}
                className="gap-1.5 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Supprimer
              </Button>
            )}
          </div>
        )}
      </div>

      {messageSucces && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{messageSucces}</span>
        </div>
      )}

      {/* Disposition 2 colonnes : Informations principales à gauche (60%), Timeline à droite (40%) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
        {/* Colonne gauche (3/5 = 60%) */}
        <div className="space-y-6 lg:col-span-3">
          {/* En-tête & description du ticket */}
          <Card className="border-border">
            <CardHeader className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="text-muted-foreground font-mono text-sm font-medium tabular-nums"
                  title={String(ticket.id)}
                >
                  #{idCourt}
                </span>
                <BadgeEtat etat={ticket.etat} avecIcone />
                <Badge variant="outline" className="gap-1 text-xs">
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  {CATEGORIE_LABELS[ticket.categorie] ?? ticket.categorie}
                </Badge>
              </div>
              <CardTitle className="text-foreground text-xl font-semibold tracking-tight">
                {ticket.titre}
              </CardTitle>

              <div className="text-muted-foreground flex flex-wrap gap-4 text-xs">
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Créé le {formatDate(ticket.dateCreation)}
                </span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Mis à jour le {formatDate(ticket.dateMiseAJour)}
                </span>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <h2 className="text-foreground mb-2 text-sm font-semibold">
                  Description de l&apos;incident
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                  {ticket.description}
                </p>
              </div>

              {ticket.utilisateurNom && (
                <>
                  <Separator />
                  <div className="text-muted-foreground flex items-center gap-2 text-xs">
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>Déclaré par {ticket.utilisateurNom}</span>
                  </div>
                </>
              )}

              {ticket.technicienId && (
                <>
                  <Separator />
                  <div className="text-muted-foreground flex items-center gap-2 text-xs">
                    <Wrench
                      className="h-4 w-4 text-[hsl(var(--state-encours))]"
                      aria-hidden="true"
                    />
                    <span>
                      Technicien assigné{ticket.technicienNom ? ` : ${ticket.technicienNom}` : ""}
                    </span>
                  </div>
                </>
              )}

              {!ticket.technicienId && (
                <>
                  <Separator />
                  <div className="text-muted-foreground flex items-center gap-2 text-xs">
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>En attente d&apos;assignation par l&apos;équipe support</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Panneau d'actions technicien */}
          {actionsPanel && (
            <Card className="border-border">
              <CardContent className="pt-6">{actionsPanel}</CardContent>
            </Card>
          )}

          {/* Pièces jointes */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-foreground text-sm font-semibold">
                Pièces jointes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PiecesJointesListe
                ticketId={id}
                readonly={ticket.etat === "CLOS"}
                canDelete={role === "ADMINISTRATEUR"}
              />
            </CardContent>
          </Card>
        </div>

        {/* Colonne droite (2/5 = 40%) : Timeline Historique */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-foreground text-sm font-semibold">
                Historique des modifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TimelineHistorique ticketId={id} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal Modification Ticket */}
      <Dialog open={modalEditionOuvert} onOpenChange={setModalEditionOuvert}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Modifier le ticket</DialogTitle>
            <DialogDescription>
              Mettez à jour les informations de cet incident tant qu&apos;il n&apos;est pas clôturé.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitEdition)} className="space-y-4 pt-2" noValidate>
            {updateMutation.isError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {updateMutation.error instanceof Error
                    ? updateMutation.error.message
                    : "Erreur lors de la modification."}
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="edit-titre">Titre</Label>
              <Input id="edit-titre" {...register("titre")} disabled={isSubmitting} />
              {errors.titre && <p className="text-xs text-red-600">{errors.titre.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-categorie">Catégorie</Label>
              <Controller
                name="categorie"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="edit-categorie">
                      <SelectValue placeholder="Sélectionnez une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {CATEGORIE_LABELS[cat] ?? cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.categorie && (
                <p className="text-xs text-red-600">{errors.categorie.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                rows={4}
                {...register("description")}
                disabled={isSubmitting}
              />
              {errors.description && (
                <p className="text-xs text-red-600">{errors.description.message}</p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalEditionOuvert(false)}
                disabled={isSubmitting}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Suppression Ticket */}
      <Dialog open={modalSuppressionOuvert} onOpenChange={setModalSuppressionOuvert}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Supprimer ce ticket ?</DialogTitle>
            <DialogDescription>
              Cette action est irréversible. Le ticket <strong>{ticket.titre}</strong>, son
              historique et ses pièces jointes seront définitivement supprimés.
            </DialogDescription>
          </DialogHeader>
          {deleteMutation.isError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {deleteMutation.error instanceof Error
                  ? deleteMutation.error.message
                  : "Erreur lors de la suppression."}
              </span>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalSuppressionOuvert(false)}
              disabled={deleteMutation.isPending}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleSupprimer()}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Supprimer définitivement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
