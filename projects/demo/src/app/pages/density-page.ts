import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { LucideMail, LucidePencil, LucideX } from '@lucide/angular';
import {
  SpeedActionMenu,
  SpeedButton,
  SpeedCheckbox,
  SpeedControl,
  SpeedDialog,
  SpeedField,
  SpeedFilterOption,
  SpeedFilterTabs,
  SpeedMenuItem,
  SpeedSelect,
  SpeedStatus,
  SpeedStatusBadge,
} from '@speedernet/ui';

interface Invoice {
  number: string;
  client: string;
  salesperson: string;
  date: string;
  due: string;
  net: string;
  vat: string;
  gross: string;
  status: SpeedStatus;
  statusLabel: string;
  payment: string;
  reminders: number;
  lastReminder: string;
  agency: string;
  overdue?: boolean;
}

const INVOICES: Invoice[] = [
  {
    number: 'FA-2026-0412',
    client: 'Boulangerie Martin',
    salesperson: 'Camille Dupont',
    date: '02/11/2026',
    due: '02/12/2026',
    net: '1 250,00 €',
    vat: '250,00 €',
    gross: '1 500,00 €',
    status: 'confirmed',
    statusLabel: 'Payée',
    payment: 'Virement',
    reminders: 0,
    lastReminder: '—',
    agency: 'Lyon',
  },
  {
    number: 'FA-2026-0413',
    client: 'Garage des Pentes',
    salesperson: 'Nicolas Bernard',
    date: '04/11/2026',
    due: '04/12/2026',
    net: '3 480,00 €',
    vat: '696,00 €',
    gross: '4 176,00 €',
    status: 'pending',
    statusLabel: 'En attente',
    payment: 'Chèque',
    reminders: 1,
    lastReminder: '28/11/2026',
    agency: 'Villeurbanne',
  },
  {
    number: 'FA-2026-0414',
    client: 'Imprimerie Lumière',
    salesperson: 'Camille Dupont',
    date: '05/10/2026',
    due: '05/11/2026',
    net: '820,00 €',
    vat: '164,00 €',
    gross: '984,00 €',
    status: 'cancelled',
    statusLabel: 'En retard',
    payment: 'Virement',
    reminders: 3,
    lastReminder: '01/12/2026',
    agency: 'Lyon',
    overdue: true,
  },
  {
    number: 'FA-2026-0415',
    client: 'Cave Saint-Jean',
    salesperson: 'Inès Moreau',
    date: '12/11/2026',
    due: '12/12/2026',
    net: '2 040,00 €',
    vat: '408,00 €',
    gross: '2 448,00 €',
    status: 'pending',
    statusLabel: 'En attente',
    payment: 'Prélèvement',
    reminders: 0,
    lastReminder: '—',
    agency: 'Caluire',
  },
  {
    number: 'FA-2026-0416',
    client: 'Fleurs de Fourvière',
    salesperson: 'Nicolas Bernard',
    date: '18/11/2026',
    due: '18/12/2026',
    net: '560,00 €',
    vat: '112,00 €',
    gross: '672,00 €',
    status: 'archived',
    statusLabel: 'Brouillon',
    payment: 'Carte',
    reminders: 0,
    lastReminder: '—',
    agency: 'Lyon',
  },
];

@Component({
  selector: 'demo-density-page',
  imports: [
    SpeedActionMenu,
    SpeedButton,
    SpeedCheckbox,
    SpeedControl,
    SpeedDialog,
    SpeedField,
    SpeedFilterTabs,
    SpeedMenuItem,
    SpeedSelect,
    SpeedStatusBadge,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './pages.scss',
  template: `
    <h1>Densité des <span class="speed-highlight">écrans</span></h1>
    <p>
      Les écrans de gestion peuvent se resserrer avec <code>--speed-density</code> : un seul facteur
      règle les espacements, les hauteurs des contrôles et les tailles de texte. La zone ci-dessous
      porte la classe <code>speed-density</code>.
    </p>

    <speed-filter-tabs label="Densité de la zone" [options]="densities" [(value)]="density" />

    <section class="speed-density density-zone" [style.--speed-density]="density()">
      <h2>Factures</h2>
      <div class="speed-table-wrapper">
        <table class="speed-table speed-table-sticky-actions">
          <caption class="visually-hidden">
            Factures du mois
          </caption>
          <thead>
            <tr>
              <th scope="col">N° facture</th>
              <th scope="col">Client</th>
              <th scope="col">Commercial</th>
              <th scope="col">Date</th>
              <th scope="col">Échéance</th>
              <th scope="col">Montant HT</th>
              <th scope="col">TVA</th>
              <th scope="col">Montant TTC</th>
              <th scope="col">Statut</th>
              <th scope="col">Paiement</th>
              <th scope="col">Relances</th>
              <th scope="col">Dernière relance</th>
              <th scope="col">Agence</th>
              <th scope="col"><span class="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            @for (invoice of invoices; track invoice.number) {
              <tr [style.background]="invoice.overdue ? 'var(--tint-accent)' : null">
                <td>{{ invoice.number }}</td>
                <td>{{ invoice.client }}</td>
                <td>{{ invoice.salesperson }}</td>
                <td>{{ invoice.date }}</td>
                <td>{{ invoice.due }}</td>
                <td>{{ invoice.net }}</td>
                <td>{{ invoice.vat }}</td>
                <td>{{ invoice.gross }}</td>
                <td>
                  <speed-status-badge [status]="invoice.status" [label]="invoice.statusLabel" />
                </td>
                <td>{{ invoice.payment }}</td>
                <td>{{ invoice.reminders }}</td>
                <td>{{ invoice.lastReminder }}</td>
                <td>{{ invoice.agency }}</td>
                <td>
                  <speed-action-menu [label]="'Actions pour la facture ' + invoice.number">
                    <button speedMenuItem [icon]="pencil">Modifier</button>
                    <button speedMenuItem [icon]="mail">Relancer</button>
                    <button speedMenuItem [icon]="cancelIcon" tone="danger">Annuler</button>
                  </speed-action-menu>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <h2>Formulaire</h2>
      <form class="stack density-form" (submit)="$event.preventDefault()">
        <speed-field label="Client" hint="Raison sociale telle qu'elle figure sur la facture.">
          <input speedControl value="Boulangerie Martin" />
        </speed-field>
        <speed-select label="Mode de paiement">
          <select speedControl>
            <option>Virement</option>
            <option>Chèque</option>
            <option>Prélèvement</option>
          </select>
        </speed-select>
        <speed-field label="Montant HT" error="Saisissez un montant positif.">
          <input speedControl value="-20" />
        </speed-field>
        <speed-checkbox label="Envoyer la facture par courriel">
          <input type="checkbox" speedControl checked />
        </speed-checkbox>
        <div class="density-actions">
          <button speedButton type="button" (click)="dialog().open()">Ouvrir la fenêtre</button>
          <button speedButton variant="primary" type="submit">Enregistrer</button>
        </div>
      </form>

      <speed-dialog title="Relancer le client">
        <form id="reminder-form" class="stack" (submit)="$event.preventDefault()">
          <speed-field label="Destinataire">
            <input speedControl type="email" value="compta@boulangerie-martin.fr" />
          </speed-field>
          <speed-select label="Modèle de courriel">
            <select speedControl>
              <option>Première relance</option>
              <option>Relance ferme</option>
            </select>
          </speed-select>
        </form>
        <button speedDialogActions speedButton type="button" (click)="dialog().close()">
          Annuler
        </button>
        <button speedDialogActions speedButton variant="primary" type="submit" form="reminder-form">
          Envoyer
        </button>
      </speed-dialog>
    </section>
  `,
})
export class DensityPage {
  protected readonly dialog = viewChild.required(SpeedDialog);

  protected readonly densities: SpeedFilterOption[] = [
    { value: '1', label: 'Aérée (1)' },
    { value: '0.85', label: 'Compacte (0,85)' },
    { value: '0.75', label: 'Dense (0,75)' },
  ];
  protected readonly density = signal('1');

  protected readonly invoices = INVOICES;
  protected readonly pencil = LucidePencil.icon;
  protected readonly mail = LucideMail.icon;
  protected readonly cancelIcon = LucideX.icon;
}
