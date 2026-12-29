# Spécification de Sécurité — Espace Grâce

## 1. Invariants de Données

1. Un document `workers/{workerId}` ou `members/{memberId}` appartient strictement à un `ownerId` égal à `request.auth.uid` lors de sa création, et cet `ownerId` est immuable.
2. Les informations personnelles (`email`, `phone`, `birthDate`, `neighborhood`, `emergencyContact`) ne sont lisibles que par le propriétaire de la fiche ou par un responsable administrateur vérifié (`isAdmin()`).
3. Un utilisateur standard ne peut créer qu'une fiche au statut initial `en_attente` avec `registeredByAdmin == false`, sans pouvoir s'auto-attribuer `actif` ou modifier `adminNotes`, `verifiedAt`, `referenceCode`, `ownerId`, ou `createdAt`.
4. Toutes les écritures exigent `request.auth != null && request.auth.token.email_verified == true`.
5. Les horodatages `createdAt` et `updatedAt` sont imposés côté serveur (`request.time`).
6. Les fiches au statut `inactif` sont verrouillées : seul un administrateur peut modifier ou réactiver un dossier archivé.
7. Tout identifiant de document respecte `^[a-zA-Z0-9_\-]+$` avec une longueur maximale de 128 caractères.
8. Le référentiel `departments/{departmentId}` ne contient aucune donnée personnelle et est modifiable uniquement par un administrateur.

## 2. Les 12 Charges Utiles Malveillantes ("Dirty Dozen")

1. **Usurpation d'identité (`workers` create)**: `ownerId` différent de `request.auth.uid`. -> REFUSÉ.
2. **Auto-promotion de statut (`workers` create)**: utilisateur non-admin envoyant `status: "actif"`. -> REFUSÉ.
3. **Champ fantôme ("Shadow Field")**: ajout de `isAdmin: true` ou `verified: true` dans `members` create. -> REFUSÉ (`hasOnly`).
4. **Faux drapeau admin (`members` create)**: non-admin envoyant `registeredByAdmin: true`. -> REFUSÉ.
5. **Email non vérifié**: compte avec `email_verified: false` tentant de lire ou écrire `workers`. -> REFUSÉ.
6. **Lecture croisée de PII (`members` get)**: utilisateur A lisant la fiche de l'utilisateur B. -> REFUSÉ.
7. **Requête globale non filtrée (`workers` list)**: utilisateur non-admin exécutant une requête `list` sans clause `where('ownerId', '==', uid)`. -> REFUSÉ.
8. **Modification de statut par un non-admin (`workers` update)**: propriétaire tentant de changer `status` en `actif`. -> REFUSÉ (`affectedKeys().hasOnly(...)`).
9. **Modification d'un champ immuable (`members` update)**: modification de `createdAt` ou `referenceCode`. -> REFUSÉ.
10. **Falsification temporelle (`workers` create)**: `createdAt` défini à une date arbitraire différente de `request.time`. -> REFUSÉ.
11. **Empoisonnement d'ID ou de taille**: `workerId` de 200 caractères ou `notes` de 5000 caractères. -> REFUSÉ.
12. **Auto-inscription administrateur (`admins` create)**: utilisateur standard tentant d'écrire `/admins/{sonUid}`. -> REFUSÉ.
