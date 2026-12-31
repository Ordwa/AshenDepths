# Ashen Depths

Action RPG isometrico da browser, ispirato al genere di Diablo e Path of Exile 2. Nessuna installazione.

**Per giocare:** doppio clic su `index.html` (Chrome, Edge o Firefox).

## iPhone (in verticale)
Su un telefono il gioco diventa una console portatile: levetta per muoverti, **A** attacca / raccoglie / parla, **B** schiva, **Z** usa l'attacco secondario dell'arma, le frecce fanno quello che mappi dall'inventario (pozioni, gemma, abilità degli oggetti), **MENU** contiene l'inventario (dove si usano bende, ampolle ed elisir), **MENU** apre il menu (la minimappa si attiva dalle impostazioni). Lo schermo non si tocca: nei menu ci si muove con la croce (**A** conferma, **B** torna indietro). La mira è automatica.
Per usarlo sull'iPhone i file vanno messi online. Per provarlo su PC: `index.html?gbc`.

## Comandi (PC)
| Tasto | Azione |
|---|---|
| WASD | movimento |
| Mouse | mira |
| Clic sinistro / destro, Q, E, R | skill (tieni premuto) |
| Spazio | schivata |
| F (o clic) | raccogli, parla, apri, portale |
| I / C | inventario / statistiche |
| Tab | mappa grande |
| M, Esc | audio, pausa |

## Cosa c'è
- Nessuna scelta iniziale: parti all'accampamento e prendi Spada (Guerriero), Bastone (Mago) o Arco (Arciere). L'arma in mano decide gli attacchi; le statistiche sono uguali per tutti e crescono solo con gli oggetti (la destrezza allunga la schivata). Ogni arma ha un attacco primario e uno secondario; gli oggetti indossati danno solo bonus passivi
- Niente livelli: si diventa più forti solo con oggetti trovati sempre più in profondità
- Oggetti normali / magici / rari / unici
- Un dungeon procedurale senza fine, con un boss ogni 3 piani (8 boss, in ordine casuale); i 3 piani prendono il tema del loro boss
- Stile extraction: se muori torni all'accampamento senza perdere nulla, e la discesa riparte dal piano 1
- Sconfitto il boss si aprono due portali: piano successivo e accampamento (dove c'è la mercante). Negli altri piani il portale per l'accampamento compare a caso
- La Gemma del Portale (si trova una volta nel dungeon) apre quando vuoi un portale per l'accampamento; uscendo si torna dov'eri
- Salvataggio automatico nel browser, esportabile con un codice dalle impostazioni

## Dungeon e accampamento
- I piani restano come li hai scoperti; i mostri uccisi non tornano. La mercante vende la Campana (li fa tornare) e la Clessidra (dungeon nuovo)
- L'ingresso principale parte dal piano 1; il tuo portale ti riporta dov'eri
- Borsa di 12 posti, deposito di 16 (ogni oggetto e ogni tipo di consumabile occupa un posto)
- Deposito, falò per recuperare, incarichi di Mirel, bestiario nel menu
- Dal terzo guardiano: malus di bioma e santuari

## Modificare il gioco
`js/data.js` contiene classi, skill, mostri, boss e oggetti: cambia i numeri, salva e ricarica la pagina.
Il salvataggio è legato al browser: cancellando i dati di navigazione si perde il personaggio.
