"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useComptes,
  useCreerCompte,
  useModifierCompte,
  useReinitialiserMotDePasse,
  useSupprimerCompte,
} from "@/features/comptes/hooks/useComptes";
import { CreerCompteSchema, type CreerCompteValues, ROLES } from "@/features/comptes/schemas";
import type { CompteUtilisateur, RoleUtilisateur } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  UserPlus,
  Shield,
  Wrench,
  User,
  AlertCircle,
  CheckCircle2,
  Loader2,
  KeyRound,
  Pencil,
  Trash2,
  LockKeyhole,
} from "lucide-react";

const ROLE_LABELS: Record<string, string> = {
  UTILISATEUR: "Utilisateur",
  TECHNICIEN: "Technicien",
  ADMINISTRATEUR: "Administrateur",
};

export default function GestionComptesPage() {
  const { data: comptes, isLoading, isError, error } = useComptes();
  const creerMutation = useCreerCompte();
  const modifierMutation = useModifierCompte();
  const resetMdpMutation = useReinitialiserMotDePasse();
  const supprimerMutation = useSupprimerCompte();

  const [dialogCreationOuvert, setDialogCreationOuvert] = useState(false);
  const [compteAConfirmer, setCompteAConfirmer] = useState<CompteUtilisateur | null>(null);
  const [compteDroits, setCompteDroits] = useState<CompteUtilisateur | null>(null);
  const [droitsSelectionnes, setDroitsSelectionnes] = useState<string[]>([]);
  const [compteEdition, setCompteEdition] = useState<CompteUtilisateur | null>(null);
  const [editionNom, setEditionNom] = useState("");
  const [editionEmail, setEditionEmail] = useState("");
  const [editionRole, setEditionRole] = useState<RoleUtilisateur>("UTILISATEUR");
  const [compteResetMdp, setCompteResetMdp] = useState<CompteUtilisateur | null>(null);
  const [nouveauMdp, setNouveauMdp] = useState("");
  const [compteASupprimer, setCompteASupprimer] = useState<CompteUtilisateur | null>(null);

  const [messageSucces, setMessageSucces] = useState<string | null>(null);
  const [erreurAction, setErreurAction] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreerCompteValues>({
    resolver: zodResolver(CreerCompteSchema),
    defaultValues: {
      nom: "",
      email: "",
      role: "UTILISATEUR",
      droits: [],
    },
  });

  const notifierSucces = (msg: string) => {
    setErreurAction(null);
    setMessageSucces(msg);
  };

  const onSubmitCreation = async (values: CreerCompteValues) => {
    setErreurAction(null);
    try {
      await creerMutation.mutateAsync(values);
      setDialogCreationOuvert(false);
      reset();
      notifierSucces(`Le compte de ${values.nom} a été créé avec succès.`);
    } catch {
      // Affiché dans la modale via creerMutation.isError
    }
  };

  const handleToggleStatut = async () => {
    if (!compteAConfirmer) return;
    setErreurAction(null);
    try {
      const nouveauStatut = !compteAConfirmer.actif;
      await modifierMutation.mutateAsync({
        id: compteAConfirmer.id,
        data: { actif: nouveauStatut },
      });
      notifierSucces(
        `Le compte de ${compteAConfirmer.nom} a été ${nouveauStatut ? "réactivé" : "désactivé"}.`,
      );
      setCompteAConfirmer(null);
    } catch (err) {
      setErreurAction(err instanceof Error ? err.message : "Erreur lors de la mise à jour.");
      setCompteAConfirmer(null);
    }
  };

  const ouvrirModalEdition = (compte: CompteUtilisateur) => {
    setCompteEdition(compte);
    setEditionNom(compte.nom);
    setEditionEmail(compte.email);
    setEditionRole(compte.role);
    setErreurAction(null);
  };

  const sauvegarderEdition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compteEdition) return;
    setErreurAction(null);
    try {
      await modifierMutation.mutateAsync({
        id: compteEdition.id,
        data: {
          nom: editionNom.trim(),
          email: editionEmail.trim(),
          role: editionRole,
        },
      });
      notifierSucces(`Le compte de ${editionNom.trim()} a été mis à jour.`);
      setCompteEdition(null);
    } catch {
      // affiché via modifierMutation.isError
    }
  };

  const ouvrirModalDroits = (compte: CompteUtilisateur) => {
    setCompteDroits(compte);
    setDroitsSelectionnes(compte.droits ?? []);
  };

  const sauvegarderDroits = async () => {
    if (!compteDroits) return;
    try {
      await modifierMutation.mutateAsync({
        id: compteDroits.id,
        data: { droits: droitsSelectionnes },
      });
      notifierSucces(`Droits mis à jour pour ${compteDroits.nom}.`);
      setCompteDroits(null);
    } catch (err) {
      setErreurAction(err instanceof Error ? err.message : "Erreur lors de la mise à jour.");
    }
  };

  const toggleDroit = (droit: string) => {
    setDroitsSelectionnes((prev) =>
      prev.includes(droit) ? prev.filter((d) => d !== droit) : [...prev, droit],
    );
  };

  const handleResetMdp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compteResetMdp) return;
    try {
      await resetMdpMutation.mutateAsync({
        id: compteResetMdp.id,
        nouveauMotDePasse: nouveauMdp,
      });
      notifierSucces(`Mot de passe réinitialisé pour ${compteResetMdp.nom}.`);
      setNouveauMdp("");
      setCompteResetMdp(null);
    } catch {
      // affiché via resetMdpMutation.isError
    }
  };

  const handleSupprimerCompte = async () => {
    if (!compteASupprimer) return;
    try {
      await supprimerMutation.mutateAsync(compteASupprimer.id);
      notifierSucces(`Le compte de ${compteASupprimer.nom} a été supprimé.`);
      setCompteASupprimer(null);
    } catch {
      // affiché via supprimerMutation.isError
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestion des comptes & permissions
          </h1>
          <p className="text-sm text-slate-500">
            Création, modification, réinitialisation et gestion des comptes d&apos;accès.
          </p>
        </div>
        <Button
          onClick={() => {
            creerMutation.reset();
            setDialogCreationOuvert(true);
          }}
          className="shrink-0 gap-2"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Créer un compte</span>
        </Button>
      </div>

      {/* Messages de feedback */}
      {messageSucces && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{messageSucces}</span>
        </div>
      )}

      {erreurAction && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>{erreurAction}</span>
        </div>
      )}

      {/* Erreur de chargement */}
      {isError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>
            {error instanceof Error ? error.message : "Erreur lors du chargement des comptes."}
          </span>
        </div>
      )}

      {/* Tableau des comptes */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/75 text-xs font-semibold text-slate-500 uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Utilisateur
                </th>
                <th scope="col" className="px-4 py-3">
                  Email
                </th>
                <th scope="col" className="px-4 py-3">
                  Rôle
                </th>
                <th scope="col" className="px-4 py-3 text-center">
                  Statut
                </th>
                <th scope="col" className="px-4 py-3">
                  Permissions
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" />
                    <span className="mt-2 block text-xs">Chargement des comptes...</span>
                  </td>
                </tr>
              ) : (
                comptes?.map((compte) => (
                  <tr key={String(compte.id)} className="hover:bg-slate-50/50">
                    <td className="flex items-center gap-2 px-4 py-3.5 font-medium text-slate-900">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                        {compte.nom.charAt(0)}
                      </div>
                      <span>{compte.nom}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{compte.email}</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        {compte.role === "ADMINISTRATEUR" && (
                          <Shield className="h-3.5 w-3.5 text-indigo-600" />
                        )}
                        {compte.role === "TECHNICIEN" && (
                          <Wrench className="h-3.5 w-3.5 text-amber-600" />
                        )}
                        {compte.role === "UTILISATEUR" && (
                          <User className="h-3.5 w-3.5 text-blue-600" />
                        )}
                        {ROLE_LABELS[compte.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <Badge
                        variant="secondary"
                        className={
                          compte.actif
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }
                      >
                        {compte.actif ? "Actif" : "Désactivé"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {compte.role === "ADMINISTRATEUR" ? (
                        <div className="flex flex-wrap gap-1">
                          {compte.droits.length > 0 ? (
                            compte.droits.map((d) => (
                              <Badge key={d} variant="outline" className="px-1.5 py-0 text-[10px]">
                                {d}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-slate-400 italic">Aucun droit spécifique</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            modifierMutation.reset();
                            ouvrirModalEdition(compte);
                          }}
                          className="h-8 text-xs text-slate-600 hover:bg-slate-100"
                          title="Modifier le compte"
                        >
                          <Pencil className="mr-1 h-3.5 w-3.5" />
                          Modifier
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            resetMdpMutation.reset();
                            setNouveauMdp("");
                            setCompteResetMdp(compte);
                          }}
                          className="h-8 text-xs text-slate-600 hover:bg-slate-100"
                          title="Réinitialiser le mot de passe"
                        >
                          <LockKeyhole className="mr-1 h-3.5 w-3.5" />
                          MDP
                        </Button>
                        {compte.role === "ADMINISTRATEUR" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => ouvrirModalDroits(compte)}
                            className="h-8 text-xs text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            <KeyRound className="mr-1 h-3.5 w-3.5" />
                            Droits
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCompteAConfirmer(compte)}
                          className={`h-8 text-xs ${
                            compte.actif
                              ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                              : "border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                          }`}
                        >
                          {compte.actif ? "Désactiver" : "Activer"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            supprimerMutation.reset();
                            setCompteASupprimer(compte);
                          }}
                          className="h-8 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                          aria-label={`Supprimer le compte de ${compte.nom}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Création de Compte */}
      <Dialog open={dialogCreationOuvert} onOpenChange={setDialogCreationOuvert}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Créer un compte utilisateur</DialogTitle>
            <DialogDescription>
              Renseignez les coordonnées et le niveau d&apos;habilitation de l&apos;utilisateur.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmitCreation)} className="space-y-4 pt-2">
            {creerMutation.isError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {creerMutation.error instanceof Error
                    ? creerMutation.error.message
                    : "Erreur lors de la création du compte."}
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="nom">Nom complet</Label>
              <Input
                id="nom"
                placeholder="Ex. : Camille Martin"
                {...register("nom")}
                disabled={isSubmitting}
              />
              {errors.nom && <p className="text-xs text-red-600">{errors.nom.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Adresse e-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="camille.martin@helpdesk.cloud"
                {...register("email")}
                disabled={isSubmitting}
              />
              {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="role">Rôle attribué</Label>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="role">
                      <SelectValue placeholder="Sélectionnez un rôle" />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((role) => (
                        <SelectItem key={role} value={role}>
                          {ROLE_LABELS[role]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.role && <p className="text-xs text-red-600">{errors.role.message}</p>}
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogCreationOuvert(false)}
                disabled={isSubmitting}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Créer le compte
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Modification de Compte */}
      <Dialog open={!!compteEdition} onOpenChange={(open) => !open && setCompteEdition(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Modifier le compte</DialogTitle>
            <DialogDescription>
              Mettez à jour les informations de <strong>{compteEdition?.nom}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void sauvegarderEdition(e)} className="space-y-4 pt-2">
            {modifierMutation.isError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {modifierMutation.error instanceof Error
                    ? modifierMutation.error.message
                    : "Erreur lors de la modification."}
                </span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="edit-compte-nom">Nom complet</Label>
              <Input
                id="edit-compte-nom"
                value={editionNom}
                onChange={(e) => setEditionNom(e.target.value)}
                required
                minLength={2}
                disabled={modifierMutation.isPending}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-compte-email">Adresse e-mail</Label>
              <Input
                id="edit-compte-email"
                type="email"
                value={editionEmail}
                onChange={(e) => setEditionEmail(e.target.value)}
                required
                disabled={modifierMutation.isPending}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-compte-role">Rôle</Label>
              <Select
                value={editionRole}
                onValueChange={(v) => setEditionRole(v as RoleUtilisateur)}
                disabled={modifierMutation.isPending}
              >
                <SelectTrigger id="edit-compte-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompteEdition(null)}
                disabled={modifierMutation.isPending}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={modifierMutation.isPending}>
                {modifierMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Réinitialisation Mot de Passe */}
      <Dialog open={!!compteResetMdp} onOpenChange={(open) => !open && setCompteResetMdp(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Réinitialiser le mot de passe</DialogTitle>
            <DialogDescription>
              Définissez un nouveau mot de passe pour <strong>{compteResetMdp?.nom}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void handleResetMdp(e)} className="space-y-4 pt-2">
            {resetMdpMutation.isError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {resetMdpMutation.error instanceof Error
                    ? resetMdpMutation.error.message
                    : "Erreur lors de la réinitialisation."}
                </span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="nouveau-mdp">Nouveau mot de passe (min. 8 caractères)</Label>
              <Input
                id="nouveau-mdp"
                type="password"
                value={nouveauMdp}
                onChange={(e) => setNouveauMdp(e.target.value)}
                required
                minLength={8}
                placeholder="••••••••"
                disabled={resetMdpMutation.isPending}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompteResetMdp(null)}
                disabled={resetMdpMutation.isPending}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={resetMdpMutation.isPending}>
                {resetMdpMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Réinitialiser
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Confirmation Changement de Statut */}
      <Dialog open={!!compteAConfirmer} onOpenChange={(open) => !open && setCompteAConfirmer(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {compteAConfirmer?.actif ? "Désactiver le compte ?" : "Réactiver le compte ?"}
            </DialogTitle>
            <DialogDescription>
              {compteAConfirmer?.actif ? (
                <>
                  L&apos;utilisateur <strong>{compteAConfirmer?.nom}</strong> ne pourra plus se
                  connecter ni accéder à la plateforme.
                </>
              ) : (
                <>
                  L&apos;utilisateur <strong>{compteAConfirmer?.nom}</strong> retrouvera ses accès à
                  la plateforme.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setCompteAConfirmer(null)}>
              Annuler
            </Button>
            <Button
              variant={compteAConfirmer?.actif ? "destructive" : "default"}
              onClick={() => void handleToggleStatut()}
              disabled={modifierMutation.isPending}
            >
              {modifierMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {compteAConfirmer?.actif ? "Désactiver" : "Réactiver"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Suppression de Compte */}
      <Dialog open={!!compteASupprimer} onOpenChange={(open) => !open && setCompteASupprimer(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Supprimer ce compte ?</DialogTitle>
            <DialogDescription>
              Le compte de <strong>{compteASupprimer?.nom}</strong> ({compteASupprimer?.email}) sera
              définitivement supprimé.
            </DialogDescription>
          </DialogHeader>
          {supprimerMutation.isError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {supprimerMutation.error instanceof Error
                  ? supprimerMutation.error.message
                  : "Erreur lors de la suppression."}
              </span>
            </div>
          )}
          <DialogFooter className="pt-4">
            <Button
              variant="outline"
              onClick={() => setCompteASupprimer(null)}
              disabled={supprimerMutation.isPending}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleSupprimerCompte()}
              disabled={supprimerMutation.isPending}
            >
              {supprimerMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Droits Administrateur */}
      <Dialog open={!!compteDroits} onOpenChange={(open) => !open && setCompteDroits(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Droits d&apos;administration</DialogTitle>
            <DialogDescription>
              Définissez les droits spécifiques pour <strong>{compteDroits?.nom}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-3">
            {[
              { id: "gestion_comptes", label: "Gestion des comptes utilisateurs" },
              { id: "supervision", label: "Supervision et métriques SLA" },
              { id: "cloture_forcee", label: "Clôture d'urgence de tickets" },
            ].map((droit) => (
              <label
                key={droit.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-2.5 hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                  checked={droitsSelectionnes.includes(droit.id)}
                  onChange={() => toggleDroit(droit.id)}
                />
                <span className="text-sm font-medium text-slate-700">{droit.label}</span>
              </label>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCompteDroits(null)}>
              Annuler
            </Button>
            <Button onClick={() => void sauvegarderDroits()} disabled={modifierMutation.isPending}>
              {modifierMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
