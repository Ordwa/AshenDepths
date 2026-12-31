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
| I | inventario |
| Tab | mappa grande |
| M, Esc | audio, pausa |

## Cosa c'è
- 3 classi: Guerriero, Mago, Arciere, con 5 abilità ciascuna
- Oggetti normali / magici / rari / unici
- Un dungeon procedurale senza fine, con un boss ogni 3 piani (8 boss, in ordine casuale)
- Sconfitto il boss si aprono due portali: piano successivo e accampamento (dove c'è la mercante). Negli altri piani il portale per l'accampamento compare a caso
- Salvataggio automatico nel browser

## Modificare il gioco
`js/data.js` contiene classi, skill, mostri, boss e oggetti: cambia i numeri, salva e ricarica la pagina.
Il salvataggio è legato al browser: cancellando i dati di navigazione si perde il personaggio.
