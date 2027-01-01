# Ashen Depths

Action RPG isometrico da browser, ispirato al genere di Diablo e Path of Exile 2. Nessuna installazione.

Si gioca dal telefono, in verticale, come su una console portatile: https://ordwa.github.io/AshenDepths/

Gli oggetti lasciati a terra restano per 3 minuti dopo che lasci la mappa.

## In due
Alla Pietra del Viaggio uno apre il suo mondo e legge il codice di 6 caratteri, l'altro entra con il proprio personaggio. Mostri, bottino, portali e deposito sono quelli di chi ospita; l'ospite non usa portale, campana e clessidra. Il nome del personaggio si sceglie quando crei il salvataggio e si cambia dalla Pietra del Viaggio o da Impostazioni > Gioco. Su iPhone serve Safari. Usa la libreria [PeerJS](https://peerjs.com) (MIT, in `vendor/`).

## Cimeli
Dal piano 12 ogni guardiano può lasciare il suo cimelio (5% a vittoria, mai alla prima) con un potere che cambia il combattimento; vedi `js/relics.js`.

## In orizzontale e col controller
La configurazione del controller si fa da Impostazioni (o tenendo premuto Menu per 5 secondi), va confermata e si annulla con "Controller predefinito".

Ruotando il telefono il display va a tutto schermo, con la stessa interfaccia del computer. Levetta e tasti appaiono in trasparenza sopra il gioco (Impostazioni > Comandi per toglierli) e spariscono mentre si usa un controller (Joy-Con, ecc.): levetta o croce per muoversi, A B X Y come sul gioco, + inventario, − portale, L menu.

## Una sola interfaccia
Tutti i menu sono disegnati in un unico riquadro, il display del telefono in verticale (393 x 404); computer, tablet e telefono in orizzontale mostrano lo stesso riquadro, solo più grande (`js/desk.js`). Nei fogli di stile non vanno messe regole per un solo dispositivo.

## Grafica
Pixel art disegnata in codice (`js/pixel.js`, `js/sprites.js`, `js/creatures.js`): il mondo è dipinto a bassa risoluzione, i testi su un secondo livello nitido.

## Comandi
Levetta per muoverti e per scorrere i menu. **A** attacca / raccoglie / parla, **B** schiva (tenuto premuto dopo la schivata si corre, subendo più danni) o torna indietro, **X** attacco secondario (nei menu: azione rapida), **Y** quello che assegni dall'inventario. **MENU** apre l'elenco (inventario, mappa, statistiche, bestiario, impostazioni), ogni voce si apre da sola e **B** torna all'elenco; **START** apre subito l'inventario; **SELECT** il portale. Lo schermo non si tocca.

La scocca della console (trasparente, piena, di legno, di pietra) si sceglie da Impostazioni > Aspetto.

## Cosa c'è
- Nessuna scelta iniziale: parti all'accampamento e prendi Spada (Guerriero), Bastone (Mago) o Arco (Arciere). L'arma in mano decide gli attacchi; le statistiche sono uguali per tutti e crescono solo con gli oggetti (la destrezza allunga la schivata). Ogni arma ha un attacco primario; quelle verdi o migliori anche il secondario; gli oggetti indossati danno solo bonus passivi
- Niente livelli: si diventa più forti solo con oggetti trovati sempre più in profondità
- Oggetti normali / magici / rari / unici
- Un dungeon procedurale senza fine, con un boss ogni 3 piani (8 boss, in ordine casuale); i 3 piani prendono il tema del loro boss
- Stile extraction: se muori torni all'accampamento senza perdere nulla, e la discesa riparte dal piano 1
- Sconfitto il boss si apre un buco: ci salti dentro per andare al piano successivo, e da lì non si risale
- Visti 6 biomi, la mercante offre un incarico: abbattere 4 alberi del Bosco Antico per avere il Workbench (sezioni Materiali, Consumabili, Strumenti e Campo), che trasforma le risorse del deposito; da quel momento i mostri lasciano anche risorse. Ricette in `js/fantasy.js` e `js/craft.js`, progetto in `PROGETTO.md`
- Dopo il primo guardiano e la fine del tutorial sai aprire un portale per l'accampamento (SELECT); uscendo si torna dov'eri. La Cenere del Falò, in vendita da Miriel, riporta al campo senza portale. Sconfitto il guardiano del bosco, un carretto riporta al campo
- Tre salvataggi separati (personaggio e mondo), scelti dalla schermata iniziale
- Salvataggio automatico nel browser, esportabile e importabile come file

## Dungeon e accampamento
- I piani restano come li hai scoperti; i mostri uccisi non tornano. La mercante vende la Campana della Rinascita (fa tornare mostri e materiali raccolti) e la Clessidra (dungeon nuovo)
- L'ingresso principale parte dal primo piano di un bioma già raggiunto (1, 4, 7…), a tua scelta; il tuo portale ti riporta dov'eri
- Journal nel menu: creature, biomi esplorati e passive (500 uccisioni di un tipo: +10% di danni contro quel tipo)
- Le abilità secondarie delle armi costano mana e non hanno ricarica; quelle date dagli oggetti indossati (tasto Y) hanno solo la ricarica
- Le creature hanno tre taglie rispetto all'eroe: più basse (non pericolose), alte come lui (normali), più alte (pericolose). In una stanza c'è al massimo un pericoloso, sempre accompagnato. Ogni stanza ha un budget che cresce con il piano (`fillRoom` in `js/world.js`, numeri in `RULES.packs`): più si scende, più normali e pericolosi prendono il posto dei piccoli
- Ogni bioma ha una creatura sua (`js/natives.js`), le altre vivono in più biomi. Il bestiario mostra il bioma dopo il primo incontro e ogni tipo di oggetto lasciato dopo averlo raccolto una volta
- Dalla mercante: X (Spazio al computer) vende subito, e gli ultimi 3 oggetti venduti si possono riacquistare
- Borsa di 12 posti, deposito di 30 (ogni oggetto e ogni tipo di consumabile occupa un posto)
- Deposito, falò per recuperare, incarichi di Miriel
- Dal terzo guardiano: malus di bioma e santuari

## Modificare il gioco
`js/data.js` contiene classi, skill, mostri, boss e oggetti: cambia i numeri, salva e ricarica la pagina.
Il salvataggio è legato al browser: cancellando i dati di navigazione si perde il personaggio.

## Al computer
Solo tastiera (i tasti si cambiano in Impostazioni > Comandi): WASD o frecce per muoversi, Invio attacca o parla, Shift schiva (tenuto: corsa) e nei menu torna indietro, Spazio attacco secondario, Q quick slot, I inventario, M mappa, T portale, Esc o Tab menu.

## Raccolta
Ogni bioma ha un nodo (al massimo 4 per piano, nessuno dal guardiano) che dà 1 risorsa. Servono accetta, piccone o pala, in vendita da Miriel. Vedi `js/gather.js`.
