# Progetto: nuove creature e Workbench

Appunti di lavoro. Un mob alla volta: disegno, animazioni, risorsa con icona, oggetto con icona, ricetta, poi si pubblica.

## Avanzamento
| Mob | Risorsa | Oggetto | Stato |
|---|---|---|---|
| Slime | Muco | Ampolla densa | nel gioco (v3.5) |
| Goblin | Rivetti | Sentinella a molla | nel gioco (v3.6) |
| Scheletro | Osso | Talismano d'osso | nel gioco (v3.6) |
| Lupo mannaro | Zanna | Olio della furia | nel gioco (v3.6) |
| Orco | Cuoio spesso | Cassa rinforzata | nel gioco (v3.6) |
| Zombie | Fiele | Esca marcia | nel gioco (v3.6) |
| Ragno gigante | Seta | Bomba di zolfo, Filo della tessitrice | nel gioco (v3.6) |
| Mimic | Serratura viva | Chiave affamata | nel gioco (v3.6) |
| Golem | Nucleo | Cuore di pietra | nel gioco (v3.6) |
| Diavoletto | Corno | Patto del diavolo | nel gioco (v3.6) |
| Spettro | Essenza | Patto del diavolo, Filo della tessitrice | nel gioco (v3.6) |
| (creature già presenti) | Ghiaccio, Piuma | Globo gelido, Mantello di piume | nel gioco (v3.6) |

Deposito a 40 posti con gli incarichi: nel gioco (v3.5).

## Workbench: sezioni
- **Materiali**: pezzi lavorati (asse, palo, trave).
- **Consumabili**: monouso.
- **Strumenti**: riutilizzabili, con attesa.
- **Campo**: Cassa rinforzata; più avanti gli oggetti estetici per l'accampamento.

## Stanze evento
Tutte e nove nel gioco dalla v3.13 (js/captive.js, js/events.js, js/stations.js, js/infuse.js).
Al piano del guardiano, sempre, una stanza con un evento proprio del bioma. Ogni evento deve avere una funzione che oggi manca.

**Regola comune** (decisa): la stanza c'è sempre al piano del guardiano, per tutti, Conciatore compreso, anche se non si ha ciò che serve (materiali, oggetto raro, borsa da 40): in quel caso ci si va e non si può fare nulla. La stanza resta al suo posto, così ci si può tornare più avanti. Ci si torna dal portone, che fa già scegliere da quale gruppo di 3 piani ripartire (1, 4, 7…): la stanza è due piani sotto. Il menu del portone resta com'è, senza il nome della stanza. Su mappa e minimappa la stanza si vede (stella) solo dopo averla trovata esplorando.

| Bioma | Stanza | Funzione | Stato |
|---|---|---|---|
| Bosco Antico | Capanna del conciatore | porta la borsa dal massimo di oggi fino a 50 posti | deciso |
| Palude Livida | Calderone della strega | 8 pozioni, una per ogni malus dei biomi: annulla del tutto quel malus per 10 minuti (se serve si bilancia più avanti) | deciso |
| Fucina Sepolta | La Forgia | potenzia arma o armatura: +1, +2, +3; ogni potenziamento consuma materiali | deciso (materiali e quantità da definire) |
| Guglia del Vuoto | Tavolo degli incantamenti | alza di un grado la rarità di un oggetto, che resta lo stesso (non comune, raro, epico…) | deciso |
| Ossario del Re | Altare del Re | 3 oggetti della stessa rarità ne danno 1 nuovo, a caso, di rarità superiore | deciso |
| Abisso di Ghiaccio | Altare di ghiaccio | si incastona l'arma nel ghiaccio: i colpi rallentano il nemico | deciso, effetti in combattimento approvati |
| Gabbie | Prigioniero in cella | un piccolo goblin: ci parli, lo liberi e va al tuo accampamento | deciso |
| Cuore del Vulcano | Vasca di lava | si intinge l'arma nella lava: i colpi bruciano il nemico | deciso, effetti in combattimento approvati |
| Vetta della Tempesta | Cerchio dei fulmini | si alza l'arma al cielo e un fulmine la colpisce: la scarica rimbalza tra i nemici | deciso, effetti in combattimento approvati |

**Ordine dei biomi** (già così nel gioco): finito il tutorial il dungeon si ridisegna e il primo bioma è a caso. I nove biomi, Bosco compreso, escono tutti una volta ogni 27 piani. Nel primo giro il Bosco è sempre entro il piano 9, perché il carpentiere ha bisogno dei suoi alberi.

**Il piccolo goblin, Skrizzo** (deciso): interagendo con la cella lo si libera; dopo il dialogo si vede l'animazione di lui che se ne va. Da quel momento sta nell'accampamento e ci si può parlare. Si libera una volta sola: poi la cella resta vuota e aperta. In due va nell'accampamento di chi ospita. Uscito dalla gabbia corre via per le stanze e i corridoi, senza mai attraversare le pareti, abbastanza veloce da non poterlo seguire, fino alla scala che sale al piano precedente; se il piano non ha quella scala corre comunque da quella parte e poi sparisce di colpo. Parlandoci all'accampamento dice due o tre battute e basta: una per ogni volta che ci si interagisce, a turno, mai da solo. La sua meccanica all'accampamento si definirà e si farà più avanti.

**Infusioni** (js/infuse.js): una sola animazione per tutte le armi. L'elemento scorre sul disegno dell'arma in mano, qualunque sia e a qualsiasi angolo (`charged`), e in combattimento si vede sul nemico colpito, mai sul movimento del colpo: bruciando diventa rossastro, congelato diventa biancastro (`afflicted`, niente cristalli né fiamme attorno); il fulmine salta da uno all'altro. Ogni arma tiene una sola infusione, per sempre; una nuova prende il posto della vecchia (deciso). Ogni rituale consuma una risorsa rara, circa 1 volta su 20, che si può trovare più volte: Cuore di brace (Orco, Vulcano), Lacrima di gelo (Bruto, Abisso di Ghiaccio), Seme di folgore (Golem, Vetta).

**Le 8 pozioni**: Calura, Miasma, Vuoto, Maledizione, Gelo, Emorragia, Arsura, Elettricità statica. Il Talismano resta diverso: vale contro qualsiasi malus, ma per un piano solo.

**Costi** (decisi). Le stanze contano i materiali dell'inventario e quelli nel deposito dell'accampamento.
- Forgia, +10% a danno o difesa per livello: +1 4 Minerali e 2 Rivetti; +2 8 Minerali e 4 Rivetti; +3 12 Minerali, 6 Rivetti e 1 Nucleo.
- Tavolo degli incantamenti: non comune 2 Schegge; raro 4 Schegge; epico 6 Schegge e 1 Nucleo; leggendario 8 Schegge e 3 Nuclei.
- Calderone, 1 Fungo più: Calura 2 Zolfo; Miasma 2 Fiele; Vuoto 2 Schegge; Maledizione 2 Ossi; Gelo 2 Ghiaccio; Emorragia 2 Ferraglie; Arsura 2 Corni; Elettricità statica 2 Piume.
- Conciatore: 12 Pelli e 8 Cuoi spessi, una volta sola, borsa da 40 a 50.
- Altare del Re: solo i tre oggetti sacrificati. Rituali: 1 risorsa rara.

Da chiarire:
- La borsa più grande oggi ha 40 posti (60 è il deposito con la Cassa rinforzata) e si ottiene con tutti gli 8 guardiani del profondo, quindi dopo il primo giro completo (piano 27). Il Conciatore resta nel Bosco: serve dal secondo giro in poi.
- Le nove stanze: aspetto approvato, nel gioco.
- **Multiplayer**: il nome degli altri giocatori ha il colore della loro arma (`tag` in CLASSES).
- **Skrizzo in spedizione** (fatto, js/errand.js): parlandoci lo si manda in un bioma già raggiunto: 1 ora 5 risorse, 3 ore 12, 8 ore 25, in tempo reale e anche a gioco chiuso. Porta solo risorse di quel bioma che al momento della partenza sono già nel deposito, mai essenze; quella che si raccoglie lì esce tre volte più spesso di quelle delle creature. Una spedizione alla volta. Al ritorno mette tutto nel deposito; se è pieno tiene il resto e riprova. In due lo manda solo chi ospita.

## Ingresso del dungeon (nel gioco, v3.9.2)
js/rift.js: l'arco del bosco e il glitch, anche nella splash page. js/gates.js: gli altri otto, uno per accampamento.

## Argomenti rimasti aperti (da questa chat e dalle precedenti)
- **Oggetti estetici** per l'accampamento: quali, e con che materiali. Assi, pali e travi nascono per questo.
- **Borse dal banco**: idea di usare la Pelle per creare una borsa. Oggi le borse arrivano solo dagli incarichi.
- **Banco da conciatore**, o altre postazioni per lavorare le risorse dei mostri, e una **forgia** per il minerale ("per ora non abbiamo una forgia").
- **Traguardi**: niente più monete (deciso; chi le ha già prese le tiene). Ogni traguardo dà un oggetto isometrico da mettere nell'accampamento (fatto). Nel Journal il premio non ancora vinto si vede solo come sagoma nera, senza nome; a colori quando lo si ottiene (deciso). Premi: Primo sangue → Ceppo col coltello; Cacciatore → Rastrelliera dei trofei; Flagello → Totem di teschi; Caduta del primo trono → Trono spezzato; Nessun trono in piedi → Obelisco degli otto; Piede fuori dal campo → Cartello dei viandanti; Esploratore → Tenda con zaino; Cartografo → Mappamondo d'ottone; Nelle viscere → Pozzo; Dove non arriva il giorno → Lanterna eterna; Mani sporche → Carriola fiorita; Mastro artigiano → Gufo a molla; Tasche pesanti → Mimic addomesticato. Si mettono e si tolgono dal menu del falò, ognuno in un posto fisso, raggruppati per tema: caccia, lavoro e commercio, guardiani, viaggio, profondità; la radura è allungata verso il basso per farceli stare, e niente va davanti a deposito e Workbench. Forziere, Mimic e Mimic addomesticato sono lo stesso disegno (js/mimic.js, fatto) (js/trophies.js, fatto). L'oggetto va anche a chi ha già il traguardo.
- **Nome ufficiale** per gli oggetti con cui si interagisce: oggi li chiamiamo "nodi" solo tra noi.
- **Gioco in due**: il server di passaggio (TURN) è scartato. Le ultime versioni non sono state provate in due.
- **Prova su un telefono vero** dell'interfaccia unica.
- **Slot dell'inventario**: l'equipaggiamento potrà avere nuovi slot.

## Approvato
- **Deposito**: si parte da 30 posti; i due incarichi del mercante che lo ampliano danno +5 ciascuno (oggi +4), così si arriva a 40. Chi li ha già completati riceve i posti mancanti. Da 40 a 60 solo con la Cassa rinforzata.
- **Cuore di pietra**: 1 Nucleo + 2 Schegge. Al colpo mortale si diventa di pietra per 3 secondi, poi ci si rialza con il 30% della vita. Si consuma, se ne porta uno alla volta.
- Le ricette devono servire dal piano 16 in poi, quando si sblocca il Workbench.
- La maggior parte degli oggetti creati è monouso, alcuni sono riutilizzabili.

## Rimandato
- Kit del fabbro e Nucleo inciso (modifiche all'equipaggiamento): a una postazione dedicata, altare, tavolo degli incantamenti o incudine.
- Viverna: forse un guardiano drago.
- Fune che salta alla scala: scartata.

## Approvato: creature per bioma (* = aggiunte con la v3.5 e v3.6)
| Bioma | Non pericolosi | Normali | Pericolosi |
|---|---|---|---|
| Bosco Antico | Slime*, Goblin*, Segugio | Rovo | Bruto |
| Fucina Sepolta | Goblin*, Salamandra | Razziatore, Mimic* | Forgiato |
| Palude Livida | Slime*, Zampettante | Gonfio, Zombie* | Bruto |
| Guglia del Vuoto | Zampettante, Ragno gigante* | Cultista, Mimic* | Golem* |
| Ossario del Re | Segugio, Zampettante | Arciere d'Ossa, Scheletro* | Lupo mannaro* |
| Abisso di Ghiaccio | Ragno gigante*, Segugio | Pellegrino del Gelo, Zombie* | Bruto |
| Gabbie | Segugio | Razziatore, Spettro* | Carceriere, Lupo mannaro* |
| Cuore del Vulcano | Salamandra, Diavoletto* | Cultista, Razziatore | Orco* |
| Vetta della Tempesta | Zampettante, Ragno gigante* | Arpia, Spettro* | Golem* |

Le creature lasciano risorse solo dopo lo sblocco del Workbench.

## Approvato: risorse
Slime Muco; Goblin e Forgiato Rivetti; Segugio Pelle; Rovo Legno; Bruto e Orco Cuoio spesso; Salamandra Zolfo; Razziatore Stoffa; Mimic Serratura viva; Zampettante e Zombie Fiele; Gonfio Fungo; Ragno Seta; Cultista Scheggia; Golem Nucleo; Arciere e Scheletro Osso; Lupo mannaro Zanna; Pellegrino Ghiaccio; Spettro Essenza; Carceriere Ferraglia; Diavoletto Corno; Arpia Piuma.

## Approvato: ricette
Regola: ogni risorsa entra in almeno una ricetta monouso, altrimenti diventa inutile una volta creato l'oggetto che dura.

Monouso
- Ampolla densa: 3 Muco + 1 Ampolla di vita. Cura il 35% della vita massima.
- Bomba di zolfo: 2 Zolfo + 1 Stoffa + 1 Seta. Esplosione ad area, danno che cresce col piano.
- Esca marcia: 2 Fiele + 1 Pelle. Attira i mostri in un punto.
- Globo gelido: 2 Ghiaccio + 1 Fungo. Congela i mostri vicini per 4 secondi.
- Talismano d'osso: 3 Ossi + 1 Scheggia + 1 Piuma. Annulla la debolezza del bioma per quel piano.
- Olio della furia: 1 Zanna + 1 Selce. +20% velocità d'attacco per quel piano.
- Patto del diavolo: 2 Corni + 1 Essenza. Per quel piano +35% danno inflitto, +20% subito.
- Sentinella a molla: 3 Rivetti + 1 Palo + 1 Cuoio spesso. Spara ai mostri per 20 secondi.
- Chiave affamata: 1 Serratura viva + 2 Ferraglie. Il prossimo forziere dà due oggetti.
- Cuore di pietra (approvato, vedi sopra).

Riutilizzabili
- Filo della tessitrice: 8 Sete + 3 Essenze. Mostra la strada per la scala; si riusa dopo 5 minuti. (approvato)
- Mantello di piume: 10 Piume + 6 Pelli. Per 20 secondi la schivata si ricarica nella metà del tempo; si riusa dopo 5 minuti. (approvato)

Permanente
- Cassa rinforzata: 8 Cuoi spessi + 6 Rivetti + 2 Travi. Deposito da 40 a 60, una volta sola.

## Come sono fatti nel codice
- **Regola: niente touch sullo schermo e niente mouse**, su nessun dispositivo. Ogni pagina si comanda e si scorre solo con levetta, tasti, controller o tastiera (`#stage` in `gbc.css`, `navMove` in `js/gbc.js`).
- Disegni, risorse e note delle creature: `js/fantasy.js`. Oggetti creati, effetti e ricette: `js/crafted.js` (numeri in `MADE`).
- Gli effetti "per quel piano" restano se si esce e si rientra nello stesso piano; finiscono scendendo.
- **In due** (v3.7): gli oggetti creati li usano tutti, e tutti ne vedono l'effetto. Chi li usa decide dove vanno, chi ospita li applica ai mostri (`shareMade`, `SHOWN`, `FELT`). Campana e Clessidra restano a chi ospita, perché riscrivono il suo dungeon. Le risorse cadono se almeno uno dei presenti ha il Workbench.
- Provato con due copie del gioco collegate in locale, non ancora con due telefoni veri.

## Essenze e Frammenti: il bioma dell'accampamento (nel gioco, v3.8)
Con il Workbench montato ogni guardiano lascia la propria Essenza, una sola volta (finché non la si raccoglie resta dovuta; non si vende né si getta; in due la ottiene solo chi ospita, perché il mondo è suo: l'ospite non la vede). Chi ha vinto il guardiano prima del Workbench la trova riaffrontandolo (`ESSENCES` in js/fantasy.js). La Vecchia Ceppaia no: il Bosco è il bioma di partenza.

Regola delle ricette: 1 Essenza del guardiano + 2 materiali di quel bioma (6 da raccogliere, 3 di una creatura; 1 solo Nucleo). Il progetto compare nella sezione Campo dopo aver vinto il guardiano.

| Frammento | Essenza | Da raccogliere | Da una creatura |
|---|---|---|---|
| della Fucina | di Gorran | 6 Minerali | 3 Rivetti |
| della Palude | della Madre dei Vermi | 6 Funghi | 3 Fiele |
| della Guglia | di Vaelith | 6 Schegge | 1 Nucleo |
| dell'Ossario | di Ossan | 6 Ossi | 3 Zanne |
| del Ghiaccio | di Brina | 6 Ghiaccio | 3 Sete |
| delle Gabbie | di Karg | 6 Ferraglie | 3 Pelli |
| del Vulcano | di Ignar | 6 Zolfo | 3 Corni |
| della Tempesta | dell'Occhio | 6 Selci | 3 Piume |

Si getta dall'inventario come qualsiasi oggetto: vicino al falò vola nel fuoco (`throwFragment`), lontano cade a terra. Il Frammento si consuma e cambia l'aspetto dell'accampamento (solo estetica, js/camplook.js). Il bioma resta disponibile per sempre: falò → «Modifica accampamento». In due si vede l'accampamento di chi ospita. Anche il deposito cambia: uno diverso per bioma, stessa posizione e stessa porta (js/huts.js). Al posto dei tronchi ci sono altri sedili (js/seats.js): blocchi di ghiaccio con una pelle, funghi, lastra sospesa, ossa legate, trave di ferro, gogna, roccia lavica, colonna caduta.

Un mostro pericoloso lascia risorse il 15% delle volte se comune, il 25% se blu. Gli altri: 3% bianchi, 10% blu, 50% gialli (abbassati: erano 10-20 risorse a piano).
