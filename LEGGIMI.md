# Ashen Depths

Action RPG isometrico da browser, ispirato al genere di Diablo e Path of Exile 2. Nessuna installazione.

**Per giocare:** doppio clic su `index.html` (Chrome, Edge o Firefox).

## iPhone (in verticale)
Su un telefono il gioco diventa una console portatile: levetta per muoverti, **A** attacca / raccoglie / parla, **B** schiva, **Z** ancora da definire, le quattro frecce nere usano le abilità, **MENU** apre il menu, **START** la mappa. Lo schermo non si tocca: nei menu ci si muove con la croce (**A** conferma, **B** torna indietro). La mira è automatica.
Per usarlo sull'iPhone i file vanno messi online. Per provarlo su PC: `index.html?gbc`.

## Comandi (PC)
| Tasto | Azione |
|---|---|
| WASD | movimento |
| Mouse | mira |
| Clic sinistro / destro, Q, E, R | skill (tieni premuto) |
| Spazio | schivata |
| 1 / 2 | ampolla vita / mana |
| F (o clic) | raccogli, parla, apri, portale |
| T | torna all'accampamento |
| I / K / P | inventario / gemme / passive |
| Tab | mappa grande |
| Z | nascondi oggetti normali |
| M, Esc | audio, pausa |

## Cosa c'è
- 3 classi, 5 skill ciascuna, 12 gemme di supporto da incastrare nelle skill
- Albero passivo con nodi, notevoli e nodi chiave
- Oggetti normali / magici / rari / unici e 4 tipi di schegge per modificarli
- 3 atti da 3 zone con mappe casuali e 3 boss, poi l'Abisso senza fine
- Mercante all'accampamento, salvataggio automatico nel browser

## Modificare il gioco
`js/data.js` contiene classi, skill, mostri, oggetti e atti: cambia i numeri, salva e ricarica la pagina.
Il salvataggio è legato al browser: cancellando i dati di navigazione si perde il personaggio.
