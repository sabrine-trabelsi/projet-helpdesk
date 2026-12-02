"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DeclarationTicketSchema, type DeclarationTicketValues, CATEGORIES } from "../schemas";
import { useCreateTicket } from "../hooks/useCreateTicket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { AlertCircle, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import type { EntityId } from "@/types";

interface FormulaireDeclarationProps {
  utilisateurId: EntityId;
}

const CATEGORIES_LABELS: Record<string, string> = {
  matériel: "Matériel",
  logiciel: "Logiciel",
  réseau: "Réseau",
  accès: "Accès",
  autre: "Autre",
};

export function FormulaireDeclaration({ utilisateurId }: FormulaireDeclarationProps) {
  const router = useRouter();
  const [succes, setSucces] = useState(false);
  const mutation = useCreateTicket(utilisateurId);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<DeclarationTicketValues>({
    resolver: zodResolver(DeclarationTicketSchema),
    defaultValues: {
      titre: "",
      description: "",
      categorie: undefined,
    },
  });

  const onSubmit = async (values: DeclarationTicketValues) => {
    try {
      const nouveauTicket = await mutation.mutateAsync(values);
      setSucces(true);
      reset();
      setTimeout(() => {
        router.push(`/mes-tickets/${nouveauTicket.id}`);
      }, 1200);
    } catch {
      // L'erreur est gérée par mutation.isError
    }
  };

  const disabled = isSubmitting || succes;

  return (
    <Card className="mx-auto max-w-2xl border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-slate-900">
          Nouvelle déclaration d&apos;incident
        </CardTitle>
        <CardDescription>
          Décrivez le problème informatique rencontré de manière précise afin qu&apos;un technicien
          puisse intervenir au plus vite.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-6">
          {succes && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
              <span>Incident déclaré avec succès ! Redirection vers votre ticket...</span>
            </div>
          )}

          {mutation.isError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
            >
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <span>
                {mutation.error instanceof Error
                  ? mutation.error.message
                  : "Erreur lors de la création du ticket. Veuillez réessayer."}
              </span>
            </div>
          )}

          {/* Titre */}
          <div className="space-y-2">
            <Label htmlFor="titre" className="font-semibold text-slate-700">
              Titre de l&apos;incident{" "}
              <span className="text-red-500" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id="titre"
              type="text"
              placeholder="Ex. : Impossible de me connecter au VPN de l'entreprise"
              aria-invalid={!!errors.titre}
              aria-describedby={errors.titre ? "titre-error" : "titre-help"}
              disabled={disabled}
              {...register("titre")}
            />
            <p id="titre-help" className="text-xs text-slate-500">
              Un résumé clair entre 5 et 150 caractères.
            </p>
            {errors.titre && (
              <p id="titre-error" role="alert" className="text-xs font-medium text-red-600">
                {errors.titre.message}
              </p>
            )}
          </div>

          {/* Catégorie */}
          <div className="space-y-2">
            <Label htmlFor="categorie" className="font-semibold text-slate-700">
              Catégorie{" "}
              <span className="text-red-500" aria-hidden="true">
                *
              </span>
            </Label>
            <Controller
              name="categorie"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={disabled}>
                  <SelectTrigger
                    id="categorie"
                    aria-invalid={!!errors.categorie}
                    aria-describedby={errors.categorie ? "categorie-error" : undefined}
                  >
                    <SelectValue placeholder="Sélectionnez une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {CATEGORIES_LABELS[cat] ?? cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.categorie && (
              <p id="categorie-error" role="alert" className="text-xs font-medium text-red-600">
                {errors.categorie.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="font-semibold text-slate-700">
              Description détaillée{" "}
              <span className="text-red-500" aria-hidden="true">
                *
              </span>
            </Label>
            <Textarea
              id="description"
              rows={5}
              placeholder="Décrivez le problème : depuis quand, sur quel poste, messages d'erreur, étapes déjà tentées..."
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? "description-error" : "description-help"}
              disabled={disabled}
              className="resize-none"
              {...register("description")}
            />
            <p id="description-help" className="text-xs text-slate-500">
              Minimum 20 caractères. Soyez aussi précis que possible.
            </p>
            {errors.description && (
              <p id="description-error" role="alert" className="text-xs font-medium text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <Button variant="ghost" size="sm" asChild className="text-slate-600">
            <Link href="/mes-tickets" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Retour à mes tickets
            </Link>
          </Button>
          <Button type="submit" disabled={disabled} className="w-full gap-2 sm:w-auto">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Envoi en cours...
              </>
            ) : (
              "Déclarer l'incident"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
