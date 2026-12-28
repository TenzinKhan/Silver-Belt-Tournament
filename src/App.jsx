import React, { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Shield, Swords, ScrollText, Settings, Shuffle, Plus, Trash2, Upload, ChevronRight, Flag, X, Trophy, ArrowUpRight } from "lucide-react";
import "./styles.css";

const TOURNAMENT_ROW_ID = "00000000-0000-4000-8000-000000000001";

const LANGUAGE_OPTIONS = [
  { id: "en", code: "ENG", label: "English" },
  { id: "ru", code: "RUS", label: "Русский" },
  { id: "fr", code: "FRA", label: "Français" },
  { id: "es", code: "ESP", label: "Español" }
];

function LanguageFlag({ language }) {
  const common = { className: "language-flag-svg", viewBox: "0 0 30 20", role: "img", "aria-label": ({ en: "United Kingdom flag", fr: "French flag", ru: "Russian flag", es: "Spanish flag" })[language] || "Language flag" };
  return <svg {...common}>
    {language === "en" && <>
      <rect width="30" height="20" fill="#012169"/>
      <path d="M0 0 L30 20 M30 0 L0 20" stroke="#fff" strokeWidth="5.5"/>
      <path d="M0 0 L30 20 M30 0 L0 20" stroke="#C8102E" strokeWidth="2.3"/>
      <path d="M15 0 V20 M0 10 H30" stroke="#fff" strokeWidth="8"/>
      <path d="M15 0 V20 M0 10 H30" stroke="#C8102E" strokeWidth="4.3"/>
    </>}
    {language === "fr" && <>
      <rect width="10" height="20" fill="#002395"/>
      <rect x="10" width="10" height="20" fill="#fff"/>
      <rect x="20" width="10" height="20" fill="#ED2939"/>
    </>}
    {language === "ru" && <>
      <rect width="30" height="6.67" fill="#fff"/>
      <rect y="6.67" width="30" height="6.66" fill="#0039A6"/>
      <rect y="13.33" width="30" height="6.67" fill="#D52B1E"/>
    </>}
    {language === "es" && <>
      <rect width="30" height="5" fill="#AA151B"/>
      <rect y="5" width="30" height="10" fill="#F1BF00"/>
      <rect y="15" width="30" height="5" fill="#AA151B"/>
      <path d="M9.3 6.5 H12.8 V12.4 L11.05 14 L9.3 12.4 Z" fill="#AA151B" stroke="#8C1D22" strokeWidth=".35"/>
      <path d="M10 7.3 H12.1 V10.9 H10 Z" fill="#F1BF00"/>
      <path d="M10.45 8 H11.65 M10.45 9 M10.45 10" stroke="#AA151B" strokeWidth=".45"/>
    </>}
    <rect x=".35" y=".35" width="29.3" height="19.3" rx="1.15" fill="none" stroke="#d7c7ad" strokeWidth=".7"/>
  </svg>;
}

const TRANSLATIONS = {
  fr: {
    "The Lists":"Les Lices","The Draw":"Le Tirage","The Companies":"Les Compagnies","The Rules":"Les Règles","Prize":"Prix",
    "THE TOURNAMENT PRIZE":"LE PRIX DU TOURNOI","The Silver Belt":"Le Ceinturon d'argent","Two matching belts, made for the two champions of the victorious Company.":"Deux ceinturons assortis, destinés aux deux champions de la Compagnie victorieuse.","THE CHAMPIONS' REWARD":"LA RÉCOMPENSE DES CHAMPIONS","A PAIR OF CHAMPIONS' BELTS":"LA PAIRE DES CEINTURONS DES CHAMPIONS","Two champions. One Company. Two Silver Belts.":"Deux champions. Une compagnie. Deux ceinturons d'argent.","At the close of the Grand Final, each champion of the victorious Company shall receive one of these two matching belts.":"Au terme de la grande finale, chacun des deux champions de la Compagnie victorieuse recevra l'un de ces ceinturons assortis.","Each belt is fashioned in crimson leather, adorned with finely worked silver plaques and a master-crafted silver fastening.":"Chaque ceinturon est réalisé en cuir rouge, orné de plaquettes d'argent finement travaillées et d'un fermoir façonné par un maître artisan.","CRIMSON LEATHER":"CUIR ROUGE","Deep red leather band":"Bande de cuir rouge profond","SILVER PLAQUES":"PLAQUETTES D'ARGENT","Finely worked silver plates set around the belt":"Plaquettes d'argent finement travaillées sur toute la ceinture","MASTER-CRAFTED CLASP":"FERMOIR D'ARTISAN","An ornate fastening in matching silver":"Un fermoir ouvragé en argent assorti","Two ornate silver belts displayed on navy velvet":"Deux ceinturons d'argent ouvragés présentés sur du velours bleu nuit","One belt for each champion, awarded in honour of their Company's victory.":"Un ceinturon pour chaque champion, remis en l'honneur de la victoire de leur compagnie.",
    "LIVE":"EN DIRECT","SAVING":"ENREGISTREMENT","SYNC ERROR":"ERREUR DE SYNC","SETUP NEEDED":"CONFIGURATION REQUISE","OFFLINE":"HORS LIGNE","CONNECTING":"CONNEXION",
    "Steward's office":"Bureau du Connétable",
    "A CHAMPIONSHIP OF ARMS":"UN TOURNOI D'ARMES",
    "Eight companies. Sixteen competitors. One champion.":"Huit compagnies. Seize combattants. Un champion.",
    "A contest of skill and honour, conducted in the lists under the rules of the tournament.":"Une épreuve d'adresse et d'honneur, disputée dans les lices selon les règles du tournoi.",
    "Enter the tournament":"Entrer dans le tournoi",
    "THE TOURNAMENT LISTS · A HISTORICAL MANNER, C. 1500":"LES LICES DU TOURNOI · STYLE HISTORIQUE, VERS 1500",
    "THE CHAMPIONSHIP":"LE TOURNOI",
    "A trial in the lists":"L'épreuve des lices",
    "Each company fields two fighters. A random pairing draw decides which opponents meet in the two opening duels. If the score is level at 1–1, the two opening-duel winners meet in a deciding fight. The company whose fighter wins that duel advances.":"Chaque compagnie engage deux combattants. Un tirage au sort détermine les adversaires des deux premiers duels. En cas d'égalité 1–1, les deux vainqueurs s'affrontent dans un duel décisif. La compagnie du vainqueur poursuit le tournoi.",
    "COMPANIES":"COMPAGNIES","COMPETITORS":"COMBATTANTS","DEFEATS TO ELIMINATION":"DÉFAITES AVANT ÉLIMINATION",
    "View the draw":"Voir le tirage","See the published matches":"Voir les rencontres publiées","The first draw has not yet been made":"Le premier tirage n'a pas encore eu lieu",
    "Meet the companies":"Découvrir les compagnies","Names and the individual arms of all sixteen fighters":"Noms et armoiries des seize combattants",
    "THE COMPANIES":"LES COMPAGNIES","Companies entered":"Compagnies inscrites","Each company fields two fighters. Each fighter bears the arms of their own House; the pair need not share a House.":"Chaque compagnie engage deux combattants. Chacun porte les armoiries de sa propre Maison ; ils ne sont pas tenus d'appartenir à la même Maison.","Awaiting company entry":"En attente d’inscription","FIGHTER’S HOUSE":"MAISON DU COMBATTANT","Name of House":"Nom de la Maison","HOUSE OF":"MAISON DE","House and arms awaiting":"Maison et armoiries en attente",
    "THE TOURNAMENT CHARTER":"LA CHARTE DU TOURNOI","The Laws of the Arena":"Les Lois de l'Arène","Let every Company and champion heed these articles, by which each contest shall be governed.":"Que chaque compagnie et chaque champion prennent connaissance de ces articles, qui régissent toutes les rencontres.",
    "The Making of a Company":"La Formation d'une Compagnie",
    "Two fighters shall join their strength and enter the tournament as one Company. Whether they hail from the same House or from different Houses matters not; once entered, they shall stand together beneath the banner of their Company, sharing both victory and defeat.":"Deux combattants uniront leurs forces et prendront part au tournoi sous le nom d'une seule compagnie. Qu'ils viennent de la même Maison ou de Maisons différentes importe peu ; une fois inscrits, ils combattront sous la même bannière, partageant victoire comme défaite.",
    "(A Company is a team of two fighters. Its members do not need to belong to the same House.)":"(Une Compagnie est une équipe de deux combattants. Ses membres ne sont pas tenus d'appartenir à la même Maison.)",
    "The Drawing of Opponents":"Le Tirage des Adversaires",
    "When two Companies are called to the arena, the names of their champions shall be drawn by lot. Thus shall the adversaries of the first encounter be determined, without favour to either house.":"Lorsque deux compagnies seront appelées dans l'arène, les noms de leurs champions seront tirés au sort. Ainsi seront désignés les adversaires de la première rencontre, sans faveur pour aucune maison.",
    "Should any place in the draw remain without an opposing Company, the Company assigned to it shall pass directly to the next round without contest. This passage is called a bye. If only one Company enters the lists, it shall be proclaimed champion by default.":"Si une place du tirage reste sans compagnie adverse, la compagnie qui y est affectée passe directement au tour suivant, sans combattre. Ce passage est appelé une exemption. Si une seule compagnie s'inscrit, elle est proclamée championne par défaut.",
    "(A bye is an automatic advancement, not a duel victory or a defeat; it adds no loss to the Company's record.)":"(Une exemption est une qualification automatique, et non une victoire en duel ou une défaite ; elle n'ajoute aucune défaite au palmarès de la compagnie.)",
    "(The two individual pairings are selected randomly before the encounter and remain unchanged throughout it.)":"(Les deux duels individuels sont tirés au sort avant la rencontre et leurs appariements restent inchangés jusqu'à son terme.)",
    "The Measure of a Victory":"La Mesure de la Victoire",
    "Let no herald proclaim a victor whilst both champions remain standing. The first whose strength is wholly spent shall be declared defeated, and his adversary shall receive the honour of victory. Such a defeat shall carry no stain of dishonour upon the fallen.":"Que nul héraut ne proclame de vainqueur tant que les deux champions tiennent encore debout. Le premier dont les forces seront épuisées sera déclaré vaincu, et son adversaire recevra l'honneur de la victoire. Une telle défaite ne saurait déshonorer celui qui est tombé.",
    "(The first fighter whose life bar reaches 0% loses the duel. The opponent is declared the winner.)":"(Le premier combattant dont la barre de vie atteint 0 % perd le duel. Son adversaire est déclaré vainqueur.)",
    "Should the two Companies each claim one victory, their surviving champions shall return to the field. This final contest shall settle which house may proceed.":"Si chaque compagnie remporte une victoire, les deux champions victorieux retourneront sur le terrain. Cet ultime affrontement décidera quelle maison poursuivra le tournoi.",
    "(The first two duels produce a score of either 2–0 or 1–1. In the latter case, their two winners face one another in a deciding duel. Its victor secures advancement for their Company, 2–1.)":"(Les deux premiers duels donnent un score de 2–0 ou de 1–1. Dans ce dernier cas, leurs deux vainqueurs se rencontrent dans un duel décisif. Le vainqueur qualifie sa compagnie sur le score de 2–1.)",
    "When the Lists Are Stayed":"Lorsque les Lices sont Suspendues",
    "Should the contest be halted before either champion is brought to the end of his strength, let no victory be claimed and no shame be laid upon either fighter. The Marshal shall call a pause, that the cause may be examined and all faulty equipment made sound: a damaged blade replaced, a loosened strap secured, armour adjusted, and every other necessary repair attended. When both champions are ready, the same duel shall resume, and the matter shall remain undecided until one fighter is brought to defeat.":"Si le combat venait à s'interrompre avant que l'un des champions ait épuisé ses forces, nul ne pourra revendiquer la victoire et aucun déshonneur ne pèsera sur les combattants. Le Maréchal ordonnera une pause afin d'examiner la cause de l'arrêt et de remettre en état tout équipement défectueux : remplacer une lame endommagée, resserrer une sangle, ajuster une armure ou effectuer toute autre réparation nécessaire. Lorsque les deux champions seront prêts, le même duel reprendra et restera indécis jusqu'à la défaite de l'un d'eux.",
    "(If the duel stops in game before either life bar reaches 0%, no result is recorded. Treat the interruption as an equipment or setup issue: inspect, repair or adjust what is needed, then resume the same duel. The duel ends only when one fighter's life bar reaches 0%.)":"(Si le duel s'interrompt dans le jeu avant qu'une barre de vie atteigne 0 %, aucun résultat n'est enregistré. Considérez cette interruption comme un problème d'équipement ou de réglage : inspectez, réparez ou ajustez ce qui doit l'être, puis reprenez le même duel. Celui-ci ne prend fin que lorsqu'une barre de vie atteint 0 %.)",
    "The Price of Defeat":"Le Prix de la Défaite",
    "Fortune may turn against even the worthiest of houses. A Company overcome in the upper course shall not yet abandon its hopes, but descend to the lower course, where one final opportunity for glory remains. Yet should defeat find it there once more, its banner shall be withdrawn and its tournament ended.":"La fortune peut se détourner des maisons les plus valeureuses. Une compagnie vaincue dans le parcours supérieur ne devra pas renoncer à ses espoirs : elle descendra dans le parcours inférieur, où lui restera une dernière chance de gloire. Mais si la défaite la frappe une nouvelle fois, sa bannière sera retirée et son tournoi prendra fin.",
    "(The tournament follows double elimination. A first loss sends a Company from the Winners Bracket to the Losers Bracket. A second loss eliminates it.)":"(Le tournoi suit le principe de la double élimination. Une première défaite fait passer une compagnie du tableau des vainqueurs au tableau des repêchés. Une seconde défaite l'élimine.)",
    "The Last Claim to Glory":"La Dernière Conquête de Gloire",
    "The Company that survives the Winners Bracket shall reach the final encounter without having suffered defeat. Its opposing house shall arrive from the Losers Bracket, carrying one defeat already upon its record.":"La compagnie qui triomphera du tableau des vainqueurs atteindra la rencontre finale sans avoir subi de défaite. Son adversaire viendra du tableau des repêchés, avec une défaite déjà inscrite à son palmarès.",
    "Should the latter prevail in the first final encounter, the contest shall be summoned anew. Neither house shall then possess an advantage of remaining undefeated, and the final meeting shall decide the champion beyond dispute.":"Si cette dernière remporte la première rencontre finale, le combat sera rejoué. Aucune des deux maisons ne conservera alors l'avantage de n'avoir jamais été vaincue, et cette ultime rencontre désignera le champion sans contestation.",
    "(If the Winners Bracket finalist wins the first Grand Final, it becomes champion. If the Losers Bracket finalist wins, a second Grand Final is played. Both Companies then have one defeat, and the winner of the second encounter is crowned champion.)":"(Si le finaliste du tableau des vainqueurs remporte la première grande finale, il devient champion. Si le finaliste du tableau des repêchés l'emporte, une seconde grande finale est disputée. Les deux compagnies comptent alors une défaite, et le vainqueur de la seconde rencontre est couronné champion.)",
    "Thus are the laws proclaimed. Let each champion enter the lists in honour.":"Ainsi sont proclamées les lois. Que chaque champion entre dans les lices avec honneur.",
    "THE COURSE OF THE TOURNAMENT":"LE PARCOURS DU TOURNOI","The draw":"Le Tirage",
    "Up to eight companies are drawn into the bracket. An unfilled opponent place is a bye: the company advances automatically, without a duel victory or defeat being recorded. Each encounter between two companies has two randomly assigned individual pairings. If each company wins one duel, the two duel winners meet in a deciding fight. A first team defeat sends a company to the lower bracket; a second team defeat eliminates it.":"Jusqu'à huit compagnies prennent part au tirage. Une place adverse vacante donne lieu à une exemption : la compagnie avance automatiquement, sans victoire de duel ni défaite enregistrée. Chaque rencontre entre deux compagnies comprend deux duels individuels dont les adversaires sont tirés au sort. Si chaque compagnie remporte un duel, les deux vainqueurs s'affrontent dans un duel décisif. Une première défaite d'équipe envoie la compagnie dans le tableau des repêchés ; une seconde l'élimine.",
    "The lists await their draw":"Les lices attendent le tirage","The steward may enter between one and eight companies, each with two named fighters. Empty opponent places are awarded as byes; coats of arms may be added later.":"Le Connétable peut inscrire entre une et huit compagnies, avec deux combattants nommés chacune. Les places adverses vacantes donnent lieu à une exemption ; les armoiries peuvent être ajoutées ultérieurement.","AWAITING RANDOM DRAW":"EN ATTENTE DU TIRAGE AU SORT",
    "Open steward's office":"Ouvrir le bureau du Connétable","CHAMPION OF THE SILVER BELT":"CHAMPION DU TOURNOI SILVER BELT",
    "WINNERS BRACKET":"TABLEAU DES VAINQUEURS","LOSERS BRACKET":"TABLEAU DES REPÊCHÉS",
    "Victory advances a company through the upper course.":"La victoire fait avancer une compagnie dans le parcours supérieur.",
    "A first defeat drops a company here. A second defeat ends its tournament.":"Une première défaite conduit une compagnie ici. Une seconde met fin à son tournoi.",
    "WB QUARTER-FINALS":"QUARTS DE FINALE · TABLEAU DES VAINQUEURS","WB SEMI-FINALS":"DEMI-FINALES · TABLEAU DES VAINQUEURS","WB FINAL":"FINALE · TABLEAU DES VAINQUEURS","GRAND FINAL":"GRANDE FINALE",
    "LB R1 · DROP-IN":"REPÊCHAGE · TOUR I","LB R2 · DROP-IN":"REPÊCHAGE · TOUR II","LB R3 · CONSOLATION":"REPÊCHAGE · TOUR III","LB FINAL · GRAND FINAL PATH":"FINALE DES REPÊCHÉS",
    "Advancement":"Qualification","Entry to the grand final":"Accès à la grande finale",
    "Order of combat":"Ordre des combats","Victors advance in the upper course. The first defeat sends a company to the lower course, where it may continue. A second defeat eliminates it. If the lower-course champion wins the first grand final, a deciding final is held because both finalists then have one defeat.":"Les vainqueurs avancent dans le parcours supérieur. Une première défaite envoie une compagnie dans le parcours inférieur, où elle peut poursuivre le tournoi. Une seconde défaite l'élimine. Si le champion du parcours inférieur remporte la première grande finale, une finale de départage est disputée car les deux finalistes comptent alors une défaite.",
    "Losing company drops to the Losers Bracket Final":"La compagnie vaincue descend en finale du tableau des repêchés",
    "Lower bracket winner advances to the grand final":"Le vainqueur du tableau des repêchés accède à la grande finale",
    "DUEL I":"DUEL I","DUEL II":"DUEL II","DECIDING DUEL · WINNERS MEET":"DUEL DÉCISIF · LES VAINQUEURS S'AFFRONTENT",
    "AWAITING RESULT":"EN ATTENTE DU RÉSULTAT","VICTORY":"VICTOIRE","WON":"GAGNÉ","LOST":"PERDU","VS":"CONTRE",
    "DECIDER ONLY IF THE SCORE IS 1–1":"DUEL DÉCISIF UNIQUEMENT EN CAS DE 1–1",
    "AWAITING PAIRING":"EN ATTENTE DES ADVERSAIRES","AWAITING PRECEDING RESULTS":"EN ATTENTE DES RÉSULTATS PRÉCÉDENTS",
    "LEVEL AT 1–1 · DECIDING DUEL":"ÉGALITÉ 1–1 · DUEL DÉCISIF","ONE OF TWO DUELS RECORDED":"UN DES DEUX DUELS ENREGISTRÉ","TWO INDIVIDUAL DUELS":"DEUX DUELS INDIVIDUELS",
    "NO DECIDER":"PAS DE DUEL DÉCISIF","WON BOTH DUELS":"A REMPORTÉ LES DEUX DUELS","ADVANCES":"SE QUALIFIE",
    "Quarter-final I":"Quart de finale I","Quarter-final II":"Quart de finale II","Quarter-final III":"Quart de finale III","Quarter-final IV":"Quart de finale IV",
    "Semi-final I":"Demi-finale I","Semi-final II":"Demi-finale II",
    "Lower round I · match I":"Repêchage · match I","Lower round I · match II":"Repêchage · match II","Lower round II · match I":"Repêchage · match III","Lower round II · match II":"Repêchage · match IV",
    "Winners bracket final":"Finale du tableau des vainqueurs","Lower bracket semi-final":"Demi-finale des repêchés","Lower bracket final":"Finale des repêchés","Grand final":"Grande finale","Grand final · reset":"Grande finale · revanche",
    "COMPANY":"COMPAGNIE","FIGHTER":"COMBATTANT","Remove company":"Retirer la compagnie","Fighter":"Combattant","Winner":"Vainqueur","coat of arms":"armoiries","Fighter coat of arms":"Armoiries du combattant","Unnamed fighter":"Combattant sans nom","Unnamed company":"Compagnie sans nom","Company":"Compagnie",
    "Close":"Fermer","RESTRICTED ACCESS":"ACCÈS RÉSERVÉ","The Steward's Office":"Le Bureau du Connétable","Enter the four-digit steward's seal to continue.":"Saisissez le sceau à quatre chiffres du Connétable pour continuer.",
    "FOUR-DIGIT PIN":"CODE À QUATRE CHIFFRES","Checking...":"Vérification...","Unlock the office":"Ouvrir le bureau","The lists remain open to all visitors.":"Les lices restent ouvertes à tous les visiteurs.",
    "Enter all four digits of the steward's PIN.":"Saisissez les quatre chiffres du code du Connétable.",
    "The PIN was not accepted.":"Le code n'a pas été accepté.","Incorrect PIN. Please try again.":"Code incorrect. Veuillez réessayer.","The steward PIN has not yet been configured in Vercel.":"Le code du Connétable n'a pas encore été configuré dans Vercel.","Unknown steward action.":"Action du Connétable inconnue.","The Steward's Office could not be reached. Please try again.":"Impossible de joindre le bureau du Connétable. Veuillez réessayer.",
    "Please choose a PNG, JPG or WebP image.":"Veuillez choisir une image PNG, JPG ou WebP.",
    "Please choose an image smaller than 8 MB.":"Veuillez choisir une image de moins de 8 Mo.",
    "This image could not be processed. Please try a PNG, JPG or WebP file.":"Cette image n'a pas pu être traitée. Veuillez choisir un fichier PNG, JPG ou WebP.",
    "The draw requires at least one company and no more than eight.":"Le tirage nécessite au moins une compagnie et au maximum huit.",
    "Every company needs a name and two fighter names. Coat-of-arms images are optional.":"Chaque compagnie doit avoir un nom et deux noms de combattants. Les images d'armoiries sont facultatives.",
    "A draw already exists. Replace it and erase all recorded results?":"Un tirage existe déjà. Le remplacer et effacer tous les résultats enregistrés ?",
    "Clear the draw and all match results? Company registrations will be preserved.":"Effacer le tirage et tous les résultats ? Les inscriptions des compagnies seront conservées.",
    "Delete all eight company registrations, the draw and every recorded result?":"Supprimer les inscriptions des huit compagnies, le tirage et tous les résultats enregistrés ?",
    "PRIVATE ADMINISTRATION":"ADMINISTRATION PRIVÉE","Register between one and eight companies, each with two named fighters. Unfilled opponent places are awarded as byes. Coats of arms are optional. Changes are shared with everyone when the live database is connected.":"Inscrivez entre une et huit compagnies, avec deux combattants nommés chacune. Les places adverses vacantes donnent lieu à une exemption. Les armoiries sont facultatives. Lorsque la base en direct est connectée, les modifications sont partagées avec tous les visiteurs.",
    "The latest change could not be saved. Check the connection before closing.":"La dernière modification n'a pas pu être enregistrée. Vérifiez la connexion avant de fermer.",
    "Shared tournament storage is connected. Saved changes appear for all visitors.":"Le stockage partagé du tournoi est connecté. Les modifications enregistrées apparaissent chez tous les visiteurs.",
    "Shared storage is not configured yet. Finish the Supabase setup before entering real tournament data.":"Le stockage partagé n'est pas encore configuré. Terminez la configuration Supabase avant de saisir les véritables données du tournoi.",
    "COMPANIES ENTERED":"COMPAGNIES INSCRITES","FIGHTERS":"COMBATTANTS","Company name":"Nom de la compagnie","Name of house or company":"Nom de la maison ou de la compagnie",
    "RANDOM PAIRING":"ADVERSAIRES TIRÉS AU SORT","NO ARMS UPLOADED":"AUCUNE ARMOIRIE AJOUTÉE","FIGHTER'S NAME":"NOM DU COMBATTANT","First fighter's name":"Nom du premier combattant","Second fighter's name":"Nom du second combattant",
    "Change coat of arms":"Modifier les armoiries","Choose coat of arms":"Choisir les armoiries","Add a company":"Ajouter une compagnie",
    "Redraw teams & fighter pairings":"Refaire le tirage des compagnies et des combattants","Draw teams & fighter pairings":"Tirer au sort les compagnies et les combattants",
    "Clear draw, retain registrations":"Effacer le tirage, conserver les inscriptions","Clear all tournament entries":"Effacer toutes les inscriptions du tournoi",
    "RECORD INDIVIDUAL DUELS":"ENREGISTRER LES DUELS INDIVIDUELS","Record both fighter bouts. If the result is 1–1, the two bout winners meet in a deciding duel.":"Enregistrez les deux duels. Si le score est de 1–1, les deux vainqueurs s'affrontent dans un duel décisif.",
    "DUEL I · RANDOM PAIRING":"DUEL I · ADVERSAIRES TIRÉS AU SORT","DUEL II · RANDOM PAIRING":"DUEL II · ADVERSAIRES TIRÉS AU SORT",
    "THE DECIDING DUEL":"LE DUEL DÉCISIF","WINNERS OF DUELS I & II":"VAINQUEURS DES DUELS I ET II",
    "Both opening duels won.":"A remporté les deux premiers duels.","advances 2–0.":"se qualifie sur le score de 2–0.","advances 2–1.":"se qualifie sur le score de 2–1.",
    "Awaiting preceding match results":"En attente des résultats des rencontres précédentes",
    "Only your Steward session can write to the tournament. Everyone else can view the same bracket and results; updates are delivered live while the page is open.":"Seule votre session de Connétable peut modifier le tournoi. Tous les autres visiteurs voient le même tableau et les mêmes résultats ; les mises à jour sont transmises en direct lorsque la page reste ouverte.",
    "A tournament record in a historical manner · c. 1500":"Registre du tournoi dans un style historique · vers 1500",
    "COMPANY":"COMPAGNIE",
    "BYE":"EXEMPTION","ADVANCES BY DEFAULT":"SE QUALIFIE D'OFFICE","NO DUEL OR DEFEAT RECORDED":"Aucun duel ni aucune défaite n'est enregistré.","NO COMPANY ENTERED":"AUCUNE COMPAGNIE INSCRITE","CHAMPION BY DEFAULT":"CHAMPION PAR DÉFAUT",
    "Unfilled places are awarded as byes. A bye is an automatic advancement, not a duel victory or a defeat.":"Les places vacantes donnent lieu à une exemption. Celle-ci permet d'avancer sans compter comme une victoire de duel ni une défaite.","Only one company is entered. It will be crowned champion by default.":"Une seule compagnie est inscrite. Elle sera déclarée championne par défaut."
  },
  ru: {
    "The Lists":"Арена","The Draw":"Жеребьёвка","The Companies":"Команды","The Rules":"Правила","Prize":"Награда",
    "THE TOURNAMENT PRIZE":"НАГРАДА ТУРНИРА","The Silver Belt":"Серебряный пояс","Two matching belts, made for the two champions of the victorious Company.":"Два одинаковых пояса, предназначенных двум чемпионам победившей команды.","THE CHAMPIONS' REWARD":"НАГРАДА ЧЕМПИОНОВ","A PAIR OF CHAMPIONS' BELTS":"ПАРА ПОЯСОВ ЧЕМПИОНОВ","Two champions. One Company. Two Silver Belts.":"Два чемпиона. Одна команда. Два серебряных пояса.","At the close of the Grand Final, each champion of the victorious Company shall receive one of these two matching belts.":"По окончании большого финала каждый из двух чемпионов победившей команды получит один из этих двух одинаковых поясов.","Each belt is fashioned in crimson leather, adorned with finely worked silver plaques and a master-crafted silver fastening.":"Каждый пояс выполнен из алой кожи, украшен искусно обработанными серебряными пластинами и мастерски изготовленной серебряной застёжкой.","CRIMSON LEATHER":"АЛАЯ КОЖА","Deep red leather band":"Пояс из тёмно-красной кожи","SILVER PLAQUES":"СЕРЕБРЯНЫЕ ПЛАСТИНЫ","Finely worked silver plates set around the belt":"Искусно украшенные серебряные пластины по всей длине пояса","MASTER-CRAFTED CLASP":"МАСТЕРСКАЯ ЗАСТЁЖКА","An ornate fastening in matching silver":"Изысканная застёжка из серебра","Two ornate silver belts displayed on navy velvet":"Два искусно украшенных серебряных пояса на тёмно-синем бархате","One belt for each champion, awarded in honour of their Company's victory.":"По одному поясу каждому чемпиону в честь победы их команды.",
    "LIVE":"В ЭФИРЕ","SAVING":"СОХРАНЕНИЕ","SYNC ERROR":"ОШИБКА СИНХРОНИЗАЦИИ","SETUP NEEDED":"ТРЕБУЕТСЯ НАСТРОЙКА","OFFLINE":"НЕТ СВЯЗИ","CONNECTING":"ПОДКЛЮЧЕНИЕ",
    "Steward's office":"Канцелярия распорядителя",
    "A CHAMPIONSHIP OF ARMS":"СОСТЯЗАНИЕ В ВОИНСКОМ ИСКУССТВЕ",
    "Eight companies. Sixteen competitors. One champion.":"Восемь команд. Шестнадцать бойцов. Один чемпион.",
    "A contest of skill and honour, conducted in the lists under the rules of the tournament.":"Состязание мастерства и чести на ристалище по законам турнира.",
    "Enter the tournament":"Войти в турнир",
    "THE TOURNAMENT LISTS · A HISTORICAL MANNER, C. 1500":"ТУРНИРНОЕ РИСТАЛИЩЕ · ИСТОРИЧЕСКИЙ СТИЛЬ, ОК. 1500 Г.",
    "THE CHAMPIONSHIP":"ТУРНИР",
    "A trial in the lists":"Испытание на ристалище",
    "Each company fields two fighters. A random pairing draw decides which opponents meet in the two opening duels. If the score is level at 1–1, the two opening-duel winners meet in a deciding fight. The company whose fighter wins that duel advances.":"Каждая команда выставляет двух бойцов. Случайная жеребьёвка определяет пары соперников в двух первых поединках. При счёте 1–1 победители первых поединков встречаются в решающем бою. Команда победителя проходит дальше.",
    "COMPANIES":"КОМАНДЫ","COMPETITORS":"УЧАСТНИКИ","DEFEATS TO ELIMINATION":"ПОРАЖЕНИЯ ДО ВЫЛЕТА",
    "View the draw":"Посмотреть жеребьёвку","See the published matches":"Посмотреть опубликованные матчи","The first draw has not yet been made":"Первая жеребьёвка ещё не проведена",
    "Meet the companies":"Участники турнира","Names and the individual arms of all sixteen fighters":"Имена и гербы всех шестнадцати бойцов",
    "THE COMPANIES":"КОМАНДЫ","Companies entered":"Заявленные команды","Each company fields two fighters. Each fighter bears the arms of their own House; the pair need not share a House.":"Каждая команда выставляет двух бойцов. Каждый носит герб своего Дома; они не обязаны принадлежать к одному Дому.","Awaiting company entry":"Ожидание регистрации команды","FIGHTER’S HOUSE":"ДОМ БОЙЦА","Name of House":"Название Дома","HOUSE OF":"ДОМ","House and arms awaiting":"Герб и Дом ожидают регистрации",
    "THE TOURNAMENT CHARTER":"УСТАВ ТУРНИРА","The Laws of the Arena":"Законы арены","Let every Company and champion heed these articles, by which each contest shall be governed.":"Пусть каждая команда и каждый чемпион внемлют этим статьям, по которым проводятся все состязания.",
    "The Making of a Company":"Создание команды",
    "Two fighters shall join their strength and enter the tournament as one Company. Whether they hail from the same House or from different Houses matters not; once entered, they shall stand together beneath the banner of their Company, sharing both victory and defeat.":"Два бойца объединят силы и вступят в турнир как одна команда. Неважно, принадлежат ли они к одному Дому или к разным Домам: после регистрации они будут сражаться под общим знаменем, разделяя и победу, и поражение.",
    "(A Company is a team of two fighters. Its members do not need to belong to the same House.)":"(Команда состоит из двух бойцов. Они не обязаны принадлежать к одному Дому.)",
    "The Drawing of Opponents":"Жеребьёвка соперников",
    "When two Companies are called to the arena, the names of their champions shall be drawn by lot. Thus shall the adversaries of the first encounter be determined, without favour to either house.":"Когда две команды будут вызваны на арену, имена их бойцов определятся жребием. Так будут назначены соперники первой встречи, без предпочтения какой-либо стороне.",
    "Should any place in the draw remain without an opposing Company, the Company assigned to it shall pass directly to the next round without contest. This passage is called a bye. If only one Company enters the lists, it shall be proclaimed champion by default.":"Если в сетке для команды не окажется соперника, она проходит непосредственно в следующий раунд без боя. Такой проход называется проходом без боя. Если зарегистрирована только одна команда, она объявляется чемпионом по умолчанию.",
    "(A bye is an automatic advancement, not a duel victory or a defeat; it adds no loss to the Company's record.)":"(Проход без боя означает автоматическое продвижение дальше, а не победу в поединке или поражение; он не добавляет поражение в зачёт команды.)",
    "(The two individual pairings are selected randomly before the encounter and remain unchanged throughout it.)":"(Пары соперников для двух индивидуальных поединков определяются случайно до начала встречи и остаются неизменными до её завершения.)",
    "The Measure of a Victory":"Мера победы",
    "Let no herald proclaim a victor whilst both champions remain standing. The first whose strength is wholly spent shall be declared defeated, and his adversary shall receive the honour of victory. Such a defeat shall carry no stain of dishonour upon the fallen.":"Пусть глашатай не объявляет победителя, пока оба бойца стоят на ногах. Тот, чьи силы иссякнут первым, будет признан побеждённым, а его противник получит честь победы. Такое поражение не умаляет чести павшего бойца.",
    "(The first fighter whose life bar reaches 0% loses the duel. The opponent is declared the winner.)":"(Боец, чья шкала здоровья первой достигает 0 %, проигрывает поединок. Его противник объявляется победителем.)",
    "Should the two Companies each claim one victory, their surviving champions shall return to the field. This final contest shall settle which house may proceed.":"Если каждая команда одержит по одной победе, победившие бойцы вновь выйдут на поле. Этот решающий поединок определит, какая сторона продолжит турнир.",
    "(The first two duels produce a score of either 2–0 or 1–1. In the latter case, their two winners face one another in a deciding duel. Its victor secures advancement for their Company, 2–1.)":"(Первые два поединка дают счёт 2–0 или 1–1. Во втором случае их победители встречаются в решающем поединке. Его победитель выводит свою команду дальше со счётом 2–1.)",
    "When the Lists Are Stayed":"Когда состязание приостановлено",
    "Should the contest be halted before either champion is brought to the end of his strength, let no victory be claimed and no shame be laid upon either fighter. The Marshal shall call a pause, that the cause may be examined and all faulty equipment made sound: a damaged blade replaced, a loosened strap secured, armour adjusted, and every other necessary repair attended. When both champions are ready, the same duel shall resume, and the matter shall remain undecided until one fighter is brought to defeat.":"Если поединок прервётся прежде, чем силы одного из бойцов иссякнут, победа не присуждается и никто не несёт позора. Распорядитель объявляет паузу, чтобы выяснить причину и привести снаряжение в порядок: заменить повреждённый клинок, закрепить ослабленный ремень, подогнать доспехи и выполнить прочий необходимый ремонт. Когда оба бойца будут готовы, тот же поединок возобновится и продолжится до поражения одного из них.",
    "(If the duel stops in game before either life bar reaches 0%, no result is recorded. Treat the interruption as an equipment or setup issue: inspect, repair or adjust what is needed, then resume the same duel. The duel ends only when one fighter's life bar reaches 0%.)":"(Если игровой поединок прервался до того, как одна из шкал здоровья достигла 0 %, результат не записывается. Считайте это проблемой снаряжения или настроек: проверьте, почините или отрегулируйте необходимое, затем продолжите тот же поединок. Он заканчивается только тогда, когда шкала здоровья одного бойца достигает 0 %.)",
    "The Price of Defeat":"Цена поражения",
    "Fortune may turn against even the worthiest of houses. A Company overcome in the upper course shall not yet abandon its hopes, but descend to the lower course, where one final opportunity for glory remains. Yet should defeat find it there once more, its banner shall be withdrawn and its tournament ended.":"Удача может отвернуться даже от достойнейшего Дома. Команда, потерпевшая поражение в верхней сетке, не должна терять надежду: она переходит в нижнюю сетку, где ей остаётся последний шанс на славу. Но если поражение настигнет её там вновь, её знамя будет снято, а участие в турнире завершится.",
    "(The tournament follows double elimination. A first loss sends a Company from the Winners Bracket to the Losers Bracket. A second loss eliminates it.)":"(Турнир проходит по системе двойного выбывания. Первое поражение переводит команду из верхней сетки в нижнюю. Второе поражение означает вылет.)",
    "The Last Claim to Glory":"Последний шанс на славу",
    "The Company that survives the Winners Bracket shall reach the final encounter without having suffered defeat. Its opposing house shall arrive from the Losers Bracket, carrying one defeat already upon its record.":"Команда, прошедшая верхнюю сетку, выйдет в финальную встречу без единого поражения. Её соперник придёт из нижней сетки, уже имея одно поражение в своём послужном списке.",
    "Should the latter prevail in the first final encounter, the contest shall be summoned anew. Neither house shall then possess an advantage of remaining undefeated, and the final meeting shall decide the champion beyond dispute.":"Если последняя победит в первой финальной встрече, состязание будет назначено вновь. Тогда ни одна из команд не будет иметь преимущества непобеждённой стороны, а второй финал окончательно определит чемпиона.",
    "(If the Winners Bracket finalist wins the first Grand Final, it becomes champion. If the Losers Bracket finalist wins, a second Grand Final is played. Both Companies then have one defeat, and the winner of the second encounter is crowned champion.)":"(Если финалист верхней сетки выигрывает первую большую финальную встречу, он становится чемпионом. Если побеждает финалист нижней сетки, проводится второй финал. К этому моменту у обеих команд по одному поражению, а победитель второй встречи становится чемпионом.)",
    "Thus are the laws proclaimed. Let each champion enter the lists in honour.":"Так провозглашаются законы. Пусть каждый чемпион вступает на ристалище с честью.",
    "THE COURSE OF THE TOURNAMENT":"ХОД ТУРНИРА","The draw":"Жеребьёвка",
    "Up to eight companies are drawn into the bracket. An unfilled opponent place is a bye: the company advances automatically, without a duel victory or defeat being recorded. Each encounter between two companies has two randomly assigned individual pairings. If each company wins one duel, the two duel winners meet in a deciding fight. A first team defeat sends a company to the lower bracket; a second team defeat eliminates it.":"В жеребьёвку можно включить до восьми команд. Если соперника нет, команда получает проход без боя и автоматически переходит дальше; такой проход не считается победой в поединке или поражением. В каждой встрече двух команд случайно назначаются пары для двух индивидуальных поединков. Если каждая команда выигрывает по одному бою, победители встречаются в решающем поединке. Первое командное поражение переводит команду в нижнюю сетку; второе приводит к вылету.",
    "The lists await their draw":"Ристалище ждёт жеребьёвки","The steward may enter between one and eight companies, each with two named fighters. Empty opponent places are awarded as byes; coats of arms may be added later.":"Распорядитель может зарегистрировать от одной до восьми команд, указав имена двух бойцов в каждой. Пустые места соперников становятся проходами без боя; гербы можно добавить позднее.","AWAITING RANDOM DRAW":"ОЖИДАНИЕ ЖЕРЕБЬЁВКИ",
    "Open steward's office":"Открыть канцелярию распорядителя","CHAMPION OF THE SILVER BELT":"ЧЕМПИОН SILVER BELT",
    "WINNERS BRACKET":"ВЕРХНЯЯ СЕТКА","LOSERS BRACKET":"НИЖНЯЯ СЕТКА",
    "Victory advances a company through the upper course.":"Победа продвигает команду по верхней сетке.",
    "A first defeat drops a company here. A second defeat ends its tournament.":"После первого поражения команда попадает сюда. Второе поражение завершает её турнир.",
    "WB QUARTER-FINALS":"ВЕРХНЯЯ СЕТКА · ЧЕТВЕРТЬФИНАЛЫ","WB SEMI-FINALS":"ВЕРХНЯЯ СЕТКА · ПОЛУФИНАЛЫ","WB FINAL":"ФИНАЛ ВЕРХНЕЙ СЕТКИ","GRAND FINAL":"БОЛЬШОЙ ФИНАЛ",
    "LB R1 · DROP-IN":"НИЖНЯЯ СЕТКА · РАУНД I","LB R2 · DROP-IN":"НИЖНЯЯ СЕТКА · РАУНД II","LB R3 · CONSOLATION":"НИЖНЯЯ СЕТКА · РАУНД III","LB FINAL · GRAND FINAL PATH":"ФИНАЛ НИЖНЕЙ СЕТКИ",
    "Advancement":"Продвижение","Entry to the grand final":"Выход в большой финал",
    "Order of combat":"Порядок поединков","Victors advance in the upper course. The first defeat sends a company to the lower course, where it may continue. A second defeat eliminates it. If the lower-course champion wins the first grand final, a deciding final is held because both finalists then have one defeat.":"Победители продвигаются по верхней сетке. Первое поражение переводит команду в нижнюю сетку, где она может продолжить турнир. Второе поражение приводит к вылету. Если победитель нижней сетки выиграет первый большой финал, проводится решающий повторный финал, поскольку у обоих финалистов тогда будет по одному поражению.",
    "Losing company drops to the Losers Bracket Final":"Проигравшая команда опускается в финал нижней сетки",
    "Lower bracket winner advances to the grand final":"Победитель нижней сетки выходит в большой финал",
    "DUEL I":"ПОЕДИНОК I","DUEL II":"ПОЕДИНОК II","DECIDING DUEL · WINNERS MEET":"РЕШАЮЩИЙ ПОЕДИНОК · ВСТРЕЧА ПОБЕДИТЕЛЕЙ",
    "AWAITING RESULT":"ОЖИДАЕТ РЕЗУЛЬТАТА","VICTORY":"ПОБЕДА","WON":"ПОБЕДИЛ","LOST":"ПРОИГРАЛ","VS":"ПРОТИВ",
    "DECIDER ONLY IF THE SCORE IS 1–1":"РЕШАЮЩИЙ БОЙ ТОЛЬКО ПРИ СЧЁТЕ 1–1",
    "AWAITING PAIRING":"ОЖИДАЮТСЯ ПАРЫ","AWAITING PRECEDING RESULTS":"ОЖИДАЮТСЯ РЕЗУЛЬТАТЫ ПРЕДЫДУЩИХ БОЁВ",
    "LEVEL AT 1–1 · DECIDING DUEL":"СЧЁТ 1–1 · РЕШАЮЩИЙ ПОЕДИНОК","ONE OF TWO DUELS RECORDED":"ЗАПИСАН РЕЗУЛЬТАТ ОДНОГО БОЯ","TWO INDIVIDUAL DUELS":"ДВА ИНДИВИДУАЛЬНЫХ ПОЕДИНКА",
    "NO DECIDER":"БЕЗ РЕШАЮЩЕГО БОЯ","WON BOTH DUELS":"ВЫИГРАЛ ОБА ПОЕДИНКА","ADVANCES":"ПРОХОДИТ ДАЛЬШЕ",
    "Quarter-final I":"Четвертьфинал I","Quarter-final II":"Четвертьфинал II","Quarter-final III":"Четвертьфинал III","Quarter-final IV":"Четвертьфинал IV",
    "Semi-final I":"Полуфинал I","Semi-final II":"Полуфинал II",
    "Lower round I · match I":"Нижняя сетка · матч I","Lower round I · match II":"Нижняя сетка · матч II","Lower round II · match I":"Нижняя сетка · матч III","Lower round II · match II":"Нижняя сетка · матч IV",
    "Winners bracket final":"Финал верхней сетки","Lower bracket semi-final":"Полуфинал нижней сетки","Lower bracket final":"Финал нижней сетки","Grand final":"Большой финал","Grand final · reset":"Большой финал · переигровка",
    "COMPANY":"КОМАНДА","FIGHTER":"БОЕЦ","Remove company":"Удалить команду","Fighter":"Боец","Winner":"Победитель","coat of arms":"герб","Fighter coat of arms":"Герб бойца","Unnamed fighter":"Боец без имени","Unnamed company":"Команда без названия","Company":"Команда",
    "Close":"Закрыть","RESTRICTED ACCESS":"ДОСТУП ОГРАНИЧЕН","The Steward's Office":"Канцелярия распорядителя","Enter the four-digit steward's seal to continue.":"Введите четырёхзначный код распорядителя, чтобы продолжить.",
    "FOUR-DIGIT PIN":"ЧЕТЫРЁХЗНАЧНЫЙ PIN-КОД","Checking...":"Проверка...","Unlock the office":"Открыть канцелярию","The lists remain open to all visitors.":"Ристалище открыто для всех посетителей.",
    "Enter all four digits of the steward's PIN.":"Введите все четыре цифры PIN-кода распорядителя.",
    "The PIN was not accepted.":"PIN-код не принят.","Incorrect PIN. Please try again.":"Неверный PIN-код. Попробуйте ещё раз.","The steward PIN has not yet been configured in Vercel.":"PIN-код распорядителя ещё не настроен в Vercel.","Unknown steward action.":"Неизвестное действие распорядителя.","The Steward's Office could not be reached. Please try again.":"Не удалось связаться с канцелярией распорядителя. Попробуйте ещё раз.",
    "Please choose a PNG, JPG or WebP image.":"Выберите изображение PNG, JPG или WebP.",
    "Please choose an image smaller than 8 MB.":"Выберите изображение размером менее 8 МБ.",
    "This image could not be processed. Please try a PNG, JPG or WebP file.":"Не удалось обработать это изображение. Попробуйте файл PNG, JPG или WebP.",
    "The draw requires at least one company and no more than eight.":"Для жеребьёвки требуется не менее одной и не более восьми команд.",
    "Every company needs a name and two fighter names. Coat-of-arms images are optional.":"У каждой команды должно быть название и имена двух бойцов. Изображения гербов необязательны.",
    "A draw already exists. Replace it and erase all recorded results?":"Жеребьёвка уже проведена. Заменить её и удалить все записанные результаты?",
    "Clear the draw and all match results? Company registrations will be preserved.":"Очистить жеребьёвку и все результаты матчей? Регистрации команд сохранятся.",
    "Delete all eight company registrations, the draw and every recorded result?":"Удалить регистрации всех восьми команд, жеребьёвку и все записанные результаты?",
    "PRIVATE ADMINISTRATION":"ЗАКРЫТОЕ УПРАВЛЕНИЕ","Register between one and eight companies, each with two named fighters. Unfilled opponent places are awarded as byes. Coats of arms are optional. Changes are shared with everyone when the live database is connected.":"Зарегистрируйте от одной до восьми команд, указав имена двух бойцов в каждой. Пустые места соперников дают проход без боя. Гербы необязательны. При подключённой базе данных изменения видны всем посетителям.",
    "The latest change could not be saved. Check the connection before closing.":"Последнее изменение не удалось сохранить. Проверьте соединение перед закрытием.",
    "Shared tournament storage is connected. Saved changes appear for all visitors.":"Общее хранилище турнира подключено. Сохранённые изменения видны всем посетителям.",
    "Shared storage is not configured yet. Finish the Supabase setup before entering real tournament data.":"Общее хранилище ещё не настроено. Завершите настройку Supabase до внесения настоящих данных турнира.",
    "COMPANIES ENTERED":"КОМАНД ЗАРЕГИСТРИРОВАНО","FIGHTERS":"БОЙЦЫ","Company name":"Название команды","Name of house or company":"Название Дома или команды",
    "RANDOM PAIRING":"СЛУЧАЙНЫЕ ПАРЫ","NO ARMS UPLOADED":"ГЕРБ НЕ ЗАГРУЖЕН","FIGHTER'S NAME":"ИМЯ БОЙЦА","First fighter's name":"Имя первого бойца","Second fighter's name":"Имя второго бойца",
    "Change coat of arms":"Изменить герб","Choose coat of arms":"Выбрать герб","Add a company":"Добавить команду",
    "Redraw teams & fighter pairings":"Перетянуть команды и пары бойцов","Draw teams & fighter pairings":"Провести жеребьёвку команд и пар бойцов",
    "Clear draw, retain registrations":"Очистить жеребьёвку, сохранить регистрации","Clear all tournament entries":"Удалить все записи турнира",
    "RECORD INDIVIDUAL DUELS":"ЗАПИСЬ ИНДИВИДУАЛЬНЫХ ПОЕДИНКОВ","Record both fighter bouts. If the result is 1–1, the two bout winners meet in a deciding duel.":"Запишите результаты обоих поединков. При счёте 1–1 победители встретятся в решающем поединке.",
    "DUEL I · RANDOM PAIRING":"ПОЕДИНОК I · СЛУЧАЙНАЯ ПАРА","DUEL II · RANDOM PAIRING":"ПОЕДИНОК II · СЛУЧАЙНАЯ ПАРА",
    "THE DECIDING DUEL":"РЕШАЮЩИЙ ПОЕДИНОК","WINNERS OF DUELS I & II":"ПОБЕДИТЕЛИ ПОЕДИНКОВ I И II",
    "Both opening duels won.":"Оба первых поединка выиграла команда","advances 2–0.":"проходит дальше со счётом 2–0.","advances 2–1.":"проходит дальше со счётом 2–1.",
    "Awaiting preceding match results":"Ожидание результатов предыдущих матчей",
    "Only your Steward session can write to the tournament. Everyone else can view the same bracket and results; updates are delivered live while the page is open.":"Изменять данные турнира может только сессия распорядителя. Остальные видят ту же сетку и результаты; обновления поступают в реальном времени, пока страница открыта.",
    "A tournament record in a historical manner · c. 1500":"Летопись турнира в историческом стиле · ок. 1500 г.",
    "BYE":"БЕЗ БОЯ","ADVANCES BY DEFAULT":"ПРОХОДИТ АВТОМАТИЧЕСКИ","NO DUEL OR DEFEAT RECORDED":"Поединок и поражение не засчитываются.","NO COMPANY ENTERED":"НЕТ ЗАРЕГИСТРИРОВАННЫХ КОМАНД","CHAMPION BY DEFAULT":"ЧЕМПИОН ПО УМОЛЧАНИЮ",
    "Unfilled places are awarded as byes. A bye is an automatic advancement, not a duel victory or a defeat.":"Пустые места дают проход без боя. Команда проходит дальше автоматически; это не считается победой в поединке или поражением.","Only one company is entered. It will be crowned champion by default.":"Зарегистрирована только одна команда. Она будет объявлена чемпионом по умолчанию."
  },
  es: {
    "The Lists":"La Arena","The Draw":"El Sorteo","The Companies":"Las Compañías","The Rules":"Las Reglas","Prize":"Premio",
    "THE TOURNAMENT PRIZE":"EL PREMIO DEL TORNEO","The Silver Belt":"El Cinturón de Plata","Two matching belts, made for the two champions of the victorious Company.":"Dos cinturones iguales, creados para los dos campeones de la Compañía vencedora.","THE CHAMPIONS' REWARD":"EL PREMIO DE LOS CAMPEONES","A PAIR OF CHAMPIONS' BELTS":"LOS CINTURONES DE LOS CAMPEONES","Two champions. One Company. Two Silver Belts.":"Dos campeones. Una Compañía. Dos cinturones de plata.","At the close of the Grand Final, each champion of the victorious Company shall receive one of these two matching belts.":"Al término de la Gran Final, cada uno de los dos campeones de la Compañía vencedora recibirá uno de estos cinturones iguales.","Each belt is fashioned in crimson leather, adorned with finely worked silver plaques and a master-crafted silver fastening.":"Cada cinturón está confeccionado en cuero carmesí, adornado con placas de plata finamente trabajadas y un cierre de plata elaborado por un maestro artesano.","CRIMSON LEATHER":"CUERO CARMESÍ","Deep red leather band":"Banda de cuero rojo oscuro","SILVER PLAQUES":"PLACAS DE PLATA","Finely worked silver plates set around the belt":"Placas de plata finamente trabajadas a lo largo del cinturón","MASTER-CRAFTED CLASP":"HEBILLA ARTESANAL","An ornate fastening in matching silver":"Un cierre ornamentado de plata a juego","Two ornate silver belts displayed on navy velvet":"Dos cinturones de plata ornamentados sobre terciopelo azul marino","One belt for each champion, awarded in honour of their Company's victory.":"Un cinturón para cada campeón, otorgado en honor a la victoria de su Compañía.",
    "LIVE":"EN DIRECTO","SAVING":"GUARDANDO","SYNC ERROR":"ERROR DE SINCRONIZACIÓN","SETUP NEEDED":"CONFIGURACIÓN PENDIENTE","OFFLINE":"SIN CONEXIÓN","CONNECTING":"CONECTANDO",
    "Steward's office":"Despacho del Maestre",
    "A CHAMPIONSHIP OF ARMS":"UN TORNEO DE ARMAS",
    "Eight companies. Sixteen competitors. One champion.":"Ocho compañías. Dieciséis combatientes. Un campeón.",
    "A contest of skill and honour, conducted in the lists under the rules of the tournament.":"Una prueba de destreza y honor, celebrada en la liza conforme a las leyes del torneo.",
    "Enter the tournament":"Entrar en el torneo",
    "THE TOURNAMENT LISTS · A HISTORICAL MANNER, C. 1500":"LA LIZA DEL TORNEO · ESTILO HISTÓRICO, CA. 1500",
    "THE CHAMPIONSHIP":"EL TORNEO",
    "A trial in the lists":"Una prueba en la liza",
    "Each company fields two fighters. A random pairing draw decides which opponents meet in the two opening duels. If the score is level at 1–1, the two opening-duel winners meet in a deciding fight. The company whose fighter wins that duel advances.":"Cada compañía presenta a dos combatientes. Un sorteo aleatorio determina los adversarios de los dos primeros duelos. Si el marcador queda 1–1, los dos vencedores se enfrentan en un combate decisivo. La compañía cuyo luchador gane ese duelo avanza.",
    "COMPANIES":"COMPAÑÍAS","COMPETITORS":"COMPETIDORES","DEFEATS TO ELIMINATION":"DERROTAS PARA QUEDAR ELIMINADO",
    "View the draw":"Ver el sorteo","See the published matches":"Ver los enfrentamientos publicados","The first draw has not yet been made":"Todavía no se ha celebrado el primer sorteo",
    "Meet the companies":"Conocer las compañías","Names and the individual arms of all sixteen fighters":"Nombres y escudos individuales de los dieciséis combatientes",
    "THE COMPANIES":"LAS COMPAÑÍAS","Companies entered":"Compañías inscritas","Each company fields two fighters. Each fighter bears the arms of their own House; the pair need not share a House.":"Cada compañía presenta a dos combatientes. Cada uno porta las armas de su propia Casa; no tienen que pertenecer a la misma Casa.","Awaiting company entry":"Compañía pendiente de inscripción","FIGHTER’S HOUSE":"CASA DEL COMBATIENTE","Name of House":"Nombre de la Casa","HOUSE OF":"CASA DE","House and arms awaiting":"Casa y escudo pendientes de inscripción",
    "THE TOURNAMENT CHARTER":"LA CARTA DEL TORNEO","The Laws of the Arena":"Las Leyes de la Arena","Let every Company and champion heed these articles, by which each contest shall be governed.":"Que cada compañía y cada campeón atiendan estos artículos, por los que se regirá cada contienda.",
    "The Making of a Company":"La Formación de una Compañía",
    "Two fighters shall join their strength and enter the tournament as one Company. Whether they hail from the same House or from different Houses matters not; once entered, they shall stand together beneath the banner of their Company, sharing both victory and defeat.":"Dos combatientes unirán sus fuerzas y participarán en el torneo como una sola compañía. Poco importa que procedan de la misma Casa o de Casas distintas; una vez inscritos, lucharán bajo el estandarte de su compañía, compartiendo tanto la victoria como la derrota.",
    "(A Company is a team of two fighters. Its members do not need to belong to the same House.)":"(Una Compañía es un equipo de dos combatientes. Sus miembros no tienen que pertenecer a la misma Casa.)",
    "The Drawing of Opponents":"El Sorteo de Adversarios","AWAITING RANDOM DRAW":"PENDIENTE DEL SORTEO",
    "When two Companies are called to the arena, the names of their champions shall be drawn by lot. Thus shall the adversaries of the first encounter be determined, without favour to either house.":"Cuando dos compañías sean llamadas a la arena, los nombres de sus campeones se decidirán por sorteo. Así se determinarán los adversarios del primer encuentro, sin favorecer a ninguna casa.",
    "Should any place in the draw remain without an opposing Company, the Company assigned to it shall pass directly to the next round without contest. This passage is called a bye. If only one Company enters the lists, it shall be proclaimed champion by default.":"Si una plaza del sorteo queda sin una Compañía rival, la Compañía asignada avanza directamente a la siguiente ronda sin combatir. Este pase se denomina pase directo. Si solo se inscribe una Compañía, será proclamada campeona por defecto.",
    "(A bye is an automatic advancement, not a duel victory or a defeat; it adds no loss to the Company's record.)":"(Un pase directo es un avance automático, no una victoria de duelo ni una derrota; no añade ninguna derrota al registro de la Compañía.)",
    "(The two individual pairings are selected randomly before the encounter and remain unchanged throughout it.)":"(Las dos parejas de cada duelo se sortean antes del encuentro y permanecen sin cambios durante toda la contienda.)",
    "The Measure of a Victory":"La Medida de la Victoria",
    "Let no herald proclaim a victor whilst both champions remain standing. The first whose strength is wholly spent shall be declared defeated, and his adversary shall receive the honour of victory. Such a defeat shall carry no stain of dishonour upon the fallen.":"Que ningún heraldo proclame vencedor mientras ambos campeones permanezcan en pie. Aquel cuyas fuerzas se agoten primero será declarado derrotado, y su adversario recibirá el honor de la victoria. Tal derrota no mancillará el honor del caído.",
    "(The first fighter whose life bar reaches 0% loses the duel. The opponent is declared the winner.)":"(El primer combatiente cuya barra de vida llegue al 0 % pierde el duelo. Su adversario será declarado vencedor.)",
    "Should the two Companies each claim one victory, their surviving champions shall return to the field. This final contest shall settle which house may proceed.":"Si cada compañía obtiene una victoria, sus campeones vencedores volverán al campo. Este combate final decidirá qué casa puede continuar.",
    "(The first two duels produce a score of either 2–0 or 1–1. In the latter case, their two winners face one another in a deciding duel. Its victor secures advancement for their Company, 2–1.)":"(Los dos primeros duelos dejan un marcador de 2–0 o 1–1. En este último caso, sus dos vencedores se enfrentan en un duelo decisivo. Quien venza dará el pase a su compañía por 2–1.)",
    "When the Lists Are Stayed":"Cuando se Detiene la Liza",
    "Should the contest be halted before either champion is brought to the end of his strength, let no victory be claimed and no shame be laid upon either fighter. The Marshal shall call a pause, that the cause may be examined and all faulty equipment made sound: a damaged blade replaced, a loosened strap secured, armour adjusted, and every other necessary repair attended. When both champions are ready, the same duel shall resume, and the matter shall remain undecided until one fighter is brought to defeat.":"Si el combate se interrumpe antes de que uno de los campeones agote sus fuerzas, nadie podrá reclamar la victoria ni recaerá deshonra sobre ninguno de los combatientes. El Mariscal ordenará una pausa para examinar la causa y reparar cualquier equipo defectuoso: sustituir una hoja dañada, asegurar una correa suelta, ajustar la armadura y realizar cualquier otra reparación necesaria. Cuando ambos campeones estén listos, el mismo duelo se reanudará y permanecerá sin decisión hasta que uno de los combatientes sea derrotado.",
    "(If the duel stops in game before either life bar reaches 0%, no result is recorded. Treat the interruption as an equipment or setup issue: inspect, repair or adjust what is needed, then resume the same duel. The duel ends only when one fighter's life bar reaches 0%.)":"(Si el duelo se detiene en el juego antes de que alguna barra de vida llegue al 0 %, no se registra ningún resultado. La interrupción se considera un problema de equipo o configuración: inspeccionad, reparad o ajustad lo necesario y reanudéis el mismo duelo. El duelo solo termina cuando la barra de vida de un combatiente llega al 0 %.)",
    "The Price of Defeat":"El Precio de la Derrota",
    "Fortune may turn against even the worthiest of houses. A Company overcome in the upper course shall not yet abandon its hopes, but descend to the lower course, where one final opportunity for glory remains. Yet should defeat find it there once more, its banner shall be withdrawn and its tournament ended.":"La fortuna puede volverse contra incluso la más digna de las casas. La compañía vencida en el cuadro superior no abandonará sus esperanzas, sino que descenderá al cuadro inferior, donde aún le quedará una última oportunidad de gloria. Pero si vuelve a ser derrotada allí, su estandarte será retirado y su torneo habrá terminado.",
    "(The tournament follows double elimination. A first loss sends a Company from the Winners Bracket to the Losers Bracket. A second loss eliminates it.)":"(El torneo sigue un sistema de doble eliminación. Una primera derrota envía a la compañía del cuadro de ganadores al cuadro de perdedores. Una segunda derrota la elimina.)",
    "The Last Claim to Glory":"La Última Oportunidad de Gloria",
    "The Company that survives the Winners Bracket shall reach the final encounter without having suffered defeat. Its opposing house shall arrive from the Losers Bracket, carrying one defeat already upon its record.":"La compañía que sobreviva al cuadro de ganadores llegará al encuentro final sin haber sufrido derrota alguna. Su rival llegará desde el cuadro de perdedores, con una derrota ya registrada.",
    "Should the latter prevail in the first final encounter, the contest shall be summoned anew. Neither house shall then possess an advantage of remaining undefeated, and the final meeting shall decide the champion beyond dispute.":"Si esta última vence en el primer encuentro final, la contienda se convocará de nuevo. Ninguna de las casas conservará entonces la ventaja de no haber sido derrotada, y el segundo encuentro decidirá al campeón sin disputa.",
    "(If the Winners Bracket finalist wins the first Grand Final, it becomes champion. If the Losers Bracket finalist wins, a second Grand Final is played. Both Companies then have one defeat, and the winner of the second encounter is crowned champion.)":"(Si el finalista del cuadro de ganadores vence en la primera gran final, será campeón. Si vence el finalista del cuadro de perdedores, se disputará una segunda gran final. Ambas compañías tendrán entonces una derrota, y el vencedor del segundo encuentro será coronado campeón.)",
    "Thus are the laws proclaimed. Let each champion enter the lists in honour.":"Así quedan proclamadas las leyes. Que cada campeón entre en la liza con honor.",
    "THE COURSE OF THE TOURNAMENT":"EL DESARROLLO DEL TORNEO","The draw":"El sorteo",
    "Up to eight companies are drawn into the bracket. An unfilled opponent place is a bye: the company advances automatically, without a duel victory or defeat being recorded. Each encounter between two companies has two randomly assigned individual pairings. If each company wins one duel, the two duel winners meet in a deciding fight. A first team defeat sends a company to the lower bracket; a second team defeat eliminates it.":"En el sorteo pueden participar hasta ocho compañías. Si no hay adversario para una plaza, la compañía obtiene un pase directo y avanza automáticamente; no se registra como victoria de duelo ni como derrota. Cada encuentro entre dos compañías consta de dos duelos individuales con parejas asignadas al azar. Si cada compañía gana un duelo, los dos vencedores se enfrentan en un combate decisivo. Una primera derrota de equipo envía a la compañía al cuadro inferior; una segunda la elimina.",
    "The lists await their draw":"La liza espera el sorteo","The steward may enter between one and eight companies, each with two named fighters. Empty opponent places are awarded as byes; coats of arms may be added later.":"El Maestre puede inscribir entre una y ocho compañías, con dos combatientes identificados en cada una. Las plazas de adversario vacantes se resuelven mediante un pase directo; los escudos pueden añadirse más tarde.",
    "Open steward's office":"Abrir el despacho del Maestre","CHAMPION OF THE SILVER BELT":"CAMPEÓN DEL SILVER BELT",
    "WINNERS BRACKET":"CUADRO DE GANADORES","LOSERS BRACKET":"CUADRO DE PERDEDORES",
    "Victory advances a company through the upper course.":"La victoria hace avanzar a una compañía por el cuadro superior.",
    "A first defeat drops a company here. A second defeat ends its tournament.":"Una primera derrota trae aquí a la compañía. Una segunda derrota pone fin a su torneo.",
    "WB QUARTER-FINALS":"CUARTOS DE FINAL · GANADORES","WB SEMI-FINALS":"SEMIFINALES · GANADORES","WB FINAL":"FINAL DEL CUADRO DE GANADORES","GRAND FINAL":"GRAN FINAL",
    "LB R1 · DROP-IN":"PERDEDORES · RONDA I","LB R2 · DROP-IN":"PERDEDORES · RONDA II","LB R3 · CONSOLATION":"PERDEDORES · RONDA III","LB FINAL · GRAND FINAL PATH":"FINAL DEL CUADRO DE PERDEDORES",
    "Advancement":"Clasificación","Entry to the grand final":"Acceso a la gran final",
    "Order of combat":"Orden de combate","Victors advance in the upper course. The first defeat sends a company to the lower course, where it may continue. A second defeat eliminates it. If the lower-course champion wins the first grand final, a deciding final is held because both finalists then have one defeat.":"Los vencedores avanzan por el cuadro superior. La primera derrota envía a una compañía al cuadro inferior, donde puede continuar. Una segunda derrota la elimina. Si el campeón del cuadro inferior gana la primera gran final, se disputa una final de desempate porque ambos finalistas tendrán entonces una derrota.",
    "Losing company drops to the Losers Bracket Final":"La compañía derrotada desciende a la final del cuadro de perdedores",
    "Lower bracket winner advances to the grand final":"El ganador del cuadro inferior avanza a la gran final",
    "DUEL I":"DUELO I","DUEL II":"DUELO II","DECIDING DUEL · WINNERS MEET":"DUELO DECISIVO · SE ENFRENTAN LOS GANADORES",
    "AWAITING RESULT":"PENDIENTE DEL RESULTADO","VICTORY":"VICTORIA","WON":"GANÓ","LOST":"PERDIÓ","VS":"CONTRA",
    "DECIDER ONLY IF THE SCORE IS 1–1":"DUELO DECISIVO SOLO SI EL MARCADOR ES 1–1",
    "AWAITING PAIRING":"PENDIENTE DE EMPAREJAMIENTO","AWAITING PRECEDING RESULTS":"PENDIENTE DE LOS RESULTADOS ANTERIORES",
    "LEVEL AT 1–1 · DECIDING DUEL":"EMPATE 1–1 · DUELO DECISIVO","ONE OF TWO DUELS RECORDED":"REGISTRADO UNO DE LOS DOS DUELOS","TWO INDIVIDUAL DUELS":"DOS DUELOS INDIVIDUALES",
    "NO DECIDER":"SIN DUELO DECISIVO","WON BOTH DUELS":"GANÓ AMBOS DUELOS","ADVANCES":"AVANZA",
    "Quarter-final I":"Cuartos de final I","Quarter-final II":"Cuartos de final II","Quarter-final III":"Cuartos de final III","Quarter-final IV":"Cuartos de final IV",
    "Semi-final I":"Semifinal I","Semi-final II":"Semifinal II",
    "Lower round I · match I":"Cuadro inferior · duelo I","Lower round I · match II":"Cuadro inferior · duelo II","Lower round II · match I":"Cuadro inferior · duelo III","Lower round II · match II":"Cuadro inferior · duelo IV",
    "Winners bracket final":"Final del cuadro de ganadores","Lower bracket semi-final":"Semifinal del cuadro de perdedores","Lower bracket final":"Final del cuadro de perdedores","Grand final":"Gran final","Grand final · reset":"Gran final · reinicio",
    "COMPANY":"COMPAÑÍA","FIGHTER":"COMBATIENTE","Remove company":"Eliminar compañía","Fighter":"Combatiente","Winner":"Vencedor","coat of arms":"escudo","Fighter coat of arms":"Escudo del combatiente","Unnamed fighter":"Combatiente sin nombre","Unnamed company":"Compañía sin nombre","Company":"Compañía",
    "Close":"Cerrar","RESTRICTED ACCESS":"ACCESO RESTRINGIDO","The Steward's Office":"Despacho del Maestre","Enter the four-digit steward's seal to continue.":"Introduce el código de cuatro cifras del Maestre para continuar.",
    "FOUR-DIGIT PIN":"CÓDIGO PIN DE CUATRO CIFRAS","Checking...":"Comprobando...","Unlock the office":"Abrir el despacho","The lists remain open to all visitors.":"La liza permanece abierta a todos los visitantes.",
    "Enter all four digits of the steward's PIN.":"Introduce las cuatro cifras del código PIN del Maestre.",
    "The PIN was not accepted.":"El PIN no ha sido aceptado.","Incorrect PIN. Please try again.":"PIN incorrecto. Inténtalo de nuevo.","The steward PIN has not yet been configured in Vercel.":"El PIN del Maestre aún no se ha configurado en Vercel.","Unknown steward action.":"Acción desconocida del Maestre.","The Steward's Office could not be reached. Please try again.":"No se pudo acceder al despacho del Maestre. Inténtalo de nuevo.",
    "Please choose a PNG, JPG or WebP image.":"Elige una imagen PNG, JPG o WebP.",
    "Please choose an image smaller than 8 MB.":"Elige una imagen de menos de 8 MB.",
    "This image could not be processed. Please try a PNG, JPG or WebP file.":"No se pudo procesar la imagen. Prueba con un archivo PNG, JPG o WebP.",
    "The draw requires at least one company and no more than eight.":"El sorteo requiere al menos una compañía y un máximo de ocho.",
    "Every company needs a name and two fighter names. Coat-of-arms images are optional.":"Cada compañía necesita un nombre y los nombres de dos combatientes. Las imágenes de escudos son opcionales.",
    "A draw already exists. Replace it and erase all recorded results?":"Ya existe un sorteo. ¿Deseas sustituirlo y borrar todos los resultados registrados?",
    "Clear the draw and all match results? Company registrations will be preserved.":"¿Borrar el sorteo y todos los resultados? Se conservarán las inscripciones de las compañías.",
    "Delete all eight company registrations, the draw and every recorded result?":"¿Eliminar las inscripciones de las ocho compañías, el sorteo y todos los resultados registrados?",
    "PRIVATE ADMINISTRATION":"ADMINISTRACIÓN PRIVADA","Register between one and eight companies, each with two named fighters. Unfilled opponent places are awarded as byes. Coats of arms are optional. Changes are shared with everyone when the live database is connected.":"Registra entre una y ocho compañías, cada una con dos combatientes identificados. Las plazas de adversario vacantes se resuelven con un pase directo. Los escudos son opcionales. Cuando la base de datos esté conectada, los cambios se compartirán con todos los visitantes.",
    "The latest change could not be saved. Check the connection before closing.":"No se pudo guardar el último cambio. Comprueba la conexión antes de cerrar.",
    "Shared tournament storage is connected. Saved changes appear for all visitors.":"El almacenamiento compartido del torneo está conectado. Los cambios guardados aparecen para todos los visitantes.",
    "Shared storage is not configured yet. Finish the Supabase setup before entering real tournament data.":"El almacenamiento compartido aún no está configurado. Completa la configuración de Supabase antes de introducir datos reales del torneo.",
    "COMPANIES ENTERED":"COMPAÑÍAS INSCRITAS","FIGHTERS":"COMBATIENTES","Company name":"Nombre de la compañía","Name of house or company":"Nombre de la Casa o compañía",
    "RANDOM PAIRING":"EMPAREJAMIENTO ALEATORIO","NO ARMS UPLOADED":"NO SE HA CARGADO NINGÚN ESCUDO","FIGHTER'S NAME":"NOMBRE DEL COMBATIENTE","First fighter's name":"Nombre del primer combatiente","Second fighter's name":"Nombre del segundo combatiente",
    "Change coat of arms":"Cambiar escudo","Choose coat of arms":"Elegir escudo","Add a company":"Añadir una compañía",
    "Redraw teams & fighter pairings":"Rehacer sorteo de compañías y parejas","Draw teams & fighter pairings":"Sortear compañías y parejas de combatientes",
    "Clear draw, retain registrations":"Borrar sorteo y conservar inscripciones","Clear all tournament entries":"Borrar todas las inscripciones del torneo",
    "RECORD INDIVIDUAL DUELS":"REGISTRAR DUELOS INDIVIDUALES","Record both fighter bouts. If the result is 1–1, the two bout winners meet in a deciding duel.":"Registra ambos duelos. Si el resultado es 1–1, los dos vencedores se enfrentarán en un duelo decisivo.",
    "DUEL I · RANDOM PAIRING":"DUELO I · EMPAREJAMIENTO ALEATORIO","DUEL II · RANDOM PAIRING":"DUELO II · EMPAREJAMIENTO ALEATORIO",
    "THE DECIDING DUEL":"EL DUELO DECISIVO","WINNERS OF DUELS I & II":"GANADORES DE LOS DUELOS I Y II",
    "Both opening duels won.":"Ganó los dos primeros duelos.","advances 2–0.":"avanza con un resultado de 2–0.","advances 2–1.":"avanza con un resultado de 2–1.",
    "Awaiting preceding match results":"A la espera de los resultados de los enfrentamientos anteriores",
    "Only your Steward session can write to the tournament. Everyone else can view the same bracket and results; updates are delivered live while the page is open.":"Solo tu sesión de Maestre puede modificar el torneo. Los demás visitantes pueden ver el mismo cuadro y los mismos resultados; las actualizaciones se muestran en directo mientras la página esté abierta.",
    "A tournament record in a historical manner · c. 1500":"Crónica del torneo en estilo histórico · ca. 1500",
    "BYE":"PASE DIRECTO","ADVANCES BY DEFAULT":"AVANZA AUTOMÁTICAMENTE","NO DUEL OR DEFEAT RECORDED":"No se registra duelo ni derrota.","NO COMPANY ENTERED":"NO HAY COMPAÑÍA INSCRITA","CHAMPION BY DEFAULT":"CAMPEÓN POR DEFECTO",
    "Unfilled places are awarded as byes. A bye is an automatic advancement, not a duel victory or a defeat.":"Las plazas vacantes se resuelven con un pase directo. La compañía avanza automáticamente; no cuenta como victoria de duelo ni como derrota.","Only one company is entered. It will be crowned champion by default.":"Solo hay una compañía inscrita. Será proclamada campeona por defecto."
  }
};

function tr(language, source) {
  return TRANSLATIONS[language]?.[source] || source;
}

function makeBlankPlayer(name) {
  return { name: name || "", crest: "", house: "" };
}

const SECTIONS = [
  { id: "upperFirst", title: "The upper course", subtitle: "First round · quarter-finals", matches: ["W1-0", "W1-1", "W1-2", "W1-3"] },
  { id: "upperSecond", title: "The upper course", subtitle: "Second round · semi-finals", matches: ["W2-0", "W2-1"] },
  { id: "lowerFirst", title: "The lower course", subtitle: "First round", matches: ["L1-0", "L1-1"] },
  { id: "lowerSecond", title: "The lower course", subtitle: "Second round", matches: ["L2-0", "L2-1"] },
  { id: "upperFinal", title: "The upper course", subtitle: "Final", matches: ["W3-0"] },
  { id: "lowerThird", title: "The lower course", subtitle: "Third round", matches: ["L3-0"] },
  { id: "lowerFinal", title: "The lower course", subtitle: "Final", matches: ["L4-0"] },
  { id: "grandFinal", title: "The championship", subtitle: "Grand final", matches: ["GF1-0", "GF2-0"] }
];

const MATCH_LABELS = {
  "W1-0": "Quarter-final I", "W1-1": "Quarter-final II", "W1-2": "Quarter-final III", "W1-3": "Quarter-final IV",
  "W2-0": "Semi-final I", "W2-1": "Semi-final II",
  "L1-0": "Lower round I · match I", "L1-1": "Lower round I · match II",
  "L2-0": "Lower round II · match I", "L2-1": "Lower round II · match II",
  "W3-0": "Winners bracket final", "L3-0": "Lower bracket semi-final", "L4-0": "Lower bracket final",
  "GF1-0": "Grand final", "GF2-0": "Grand final · reset"
};

const DESCENDANTS = {
  "W1-0": ["W2-0", "L1-0", "L2-0", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W1-1": ["W2-0", "L1-0", "L2-0", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W1-2": ["W2-1", "L1-1", "L2-0", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W1-3": ["W2-1", "L1-1", "L2-0", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W2-0": ["L2-1", "W3-0", "L3-0", "L4-0", "GF1-0", "GF2-0"],
  "W2-1": ["L2-0", "W3-0", "L3-0", "L4-0", "GF1-0", "GF2-0"],
  "L1-0": ["L2-0", "L3-0", "L4-0", "GF1-0", "GF2-0"],
  "L1-1": ["L2-1", "L3-0", "L4-0", "GF1-0", "GF2-0"],
  "L2-0": ["L3-0", "L4-0", "GF1-0", "GF2-0"],
  "L2-1": ["L3-0", "L4-0", "GF1-0", "GF2-0"],
  "W3-0": ["L4-0", "GF1-0", "GF2-0"],
  "L3-0": ["L4-0", "GF1-0", "GF2-0"],
  "L4-0": ["GF1-0", "GF2-0"],
  "GF1-0": ["GF2-0"]
};

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createDrawOrder(teams) {
  const entrants = shuffled(teams.map(team => team.id));
  const slots = Array(8).fill(null);
  const count = entrants.length;

  if (count === 1) {
    slots[0] = entrants[0];
    return slots;
  }
  if (count === 2) {
    slots[0] = entrants[0];
    slots[4] = entrants[1];
    return slots;
  }
  if (count === 3) {
    slots[0] = entrants[0];
    slots[1] = entrants[1];
    slots[2] = entrants[2];
    return slots;
  }

  let cursor = 0;
  const fullFirstRoundMatches = count - 4;
  for (let matchIndex = 0; matchIndex < 4; matchIndex++) {
    slots[matchIndex * 2] = entrants[cursor++] || null;
    if (matchIndex < fullFirstRoundMatches) {
      slots[matchIndex * 2 + 1] = entrants[cursor++] || null;
    }
  }
  return slots;
}

function freshTournament(teams) {
  return { teams, drawPublished: false, drawOrder: null, bouts: {}, champion: null, drawId: null };
}

const MATCH_SOURCES = {
  "W2-0": ["W1-0", "W1-1"],
  "W2-1": ["W1-2", "W1-3"],
  "L1-0": ["W1-0", "W1-1"],
  "L1-1": ["W1-2", "W1-3"],
  "L2-0": ["L1-0", "W2-1"],
  "L2-1": ["L1-1", "W2-0"],
  "W3-0": ["W2-0", "W2-1"],
  "L3-0": ["L2-0", "L2-1"],
  "L4-0": ["L3-0", "W3-0"],
  "GF1-0": ["W3-0", "L4-0"],
  "GF2-0": ["GF1-0", "L4-0"]
};

function getRecordedMatchWinner(state, matchId, pair) {
  if (!pair.every(Boolean)) return null;
  const record = state.bouts?.[matchId] || {};
  const first = record.first?.teamId || null;
  const second = record.second?.teamId || null;
  if (!first || !second) return null;
  if (first === second) return first;
  return record.decider?.teamId || null;
}

function isMatchResolved(state, matchId, visited = new Set()) {
  if (visited.has(matchId)) return false;
  const pair = getMatchPair(state, matchId);
  if (pair.every(Boolean)) return Boolean(getRecordedMatchWinner(state, matchId, pair));
  const nextVisited = new Set(visited);
  nextVisited.add(matchId);
  return (MATCH_SOURCES[matchId] || []).every(sourceId => isMatchResolved(state, sourceId, nextVisited));
}

function getMatchWinner(state, matchId) {
  const pair = getMatchPair(state, matchId);
  const entrants = pair.filter(Boolean);
  if (entrants.length === 1) {
    const sources = MATCH_SOURCES[matchId] || [];
    return sources.every(sourceId => isMatchResolved(state, sourceId)) ? entrants[0] : null;
  }
  if (entrants.length !== 2) return null;
  return getRecordedMatchWinner(state, matchId, pair);
}

function getMatchLoser(state, matchId) {
  const pair = getMatchPair(state, matchId);
  const winner = getMatchWinner(state, matchId);
  return winner && pair.includes(winner) ? pair.find(teamId => teamId !== winner) || null : null;
}

function getMatchPair(state, matchId) {
  const draw = state.drawOrder || [];
  const winner = id => getMatchWinner(state, id);
  const loser = id => getMatchLoser(state, id);
  if (matchId.startsWith("W1-")) {
    if (draw.length !== 8) return [null, null];
    const index = Number(matchId.split("-")[1]) * 2;
    return [draw[index] || null, draw[index + 1] || null];
  }
  switch (matchId) {
    case "W2-0": return [winner("W1-0"), winner("W1-1")];
    case "W2-1": return [winner("W1-2"), winner("W1-3")];
    case "L1-0": return [loser("W1-0"), loser("W1-1")];
    case "L1-1": return [loser("W1-2"), loser("W1-3")];
    case "L2-0": return [winner("L1-0"), loser("W2-1")];
    case "L2-1": return [winner("L1-1"), loser("W2-0")];
    case "W3-0": return [winner("W2-0"), winner("W2-1")];
    case "L3-0": return [winner("L2-0"), winner("L2-1")];
    case "L4-0": return [winner("L3-0"), loser("W3-0")];
    case "GF1-0": return [winner("W3-0"), winner("L4-0")];
    case "GF2-0": {
      const firstFinal = getMatchPair(state, "GF1-0");
      const firstFinalWinner = winner("GF1-0");
      const lowerChampion = winner("L4-0");
      return firstFinalWinner && lowerChampion && firstFinalWinner === lowerChampion
        ? firstFinal
        : [null, null];
    }
    default: return [null, null];
  }
}

function getPairingFlip(state, matchId, pair) {
  const record = state.bouts?.[matchId] || {};
  if (record.pairingFlip === 0 || record.pairingFlip === 1) return record.pairingFlip;
  if (record.first || record.second || record.decider) return 0;

  const seed = [state.drawId || (state.drawOrder || []).join(":"), matchId, ...pair].join("|");
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index++) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b);
  hash ^= hash >>> 16;
  return hash & 1;
}

function getDuelPairings(state, matchId, pair) {
  if (!pair?.every(Boolean)) return { first: [], second: [], pairingFlip: 0 };
  const pairingFlip = getPairingFlip(state, matchId, pair);
  return {
    pairingFlip,
    first: [
      { teamId: pair[0], playerIndex: 0 },
      { teamId: pair[1], playerIndex: pairingFlip }
    ],
    second: [
      { teamId: pair[0], playerIndex: 1 },
      { teamId: pair[1], playerIndex: 1 - pairingFlip }
    ]
  };
}

function getChampion(state) {
  if (state.drawPublished && state.teams?.length === 1) return state.teams[0].id;
  const upperChampion = getMatchWinner(state, "W3-0");
  const lowerChampion = getMatchWinner(state, "L4-0");
  const firstFinalWinner = getMatchWinner(state, "GF1-0");
  if (!upperChampion || !lowerChampion || !firstFinalWinner) return null;
  if (firstFinalWinner === upperChampion) return upperChampion;
  return getMatchWinner(state, "GF2-0");
}

function App() {
  const [view, setView] = useState("home");
  const [language, setLanguage] = useState(() => {
    try {
      const saved = window.localStorage.getItem("silver-belt-language");
      return LANGUAGE_OPTIONS.some(option => option.id === saved) ? saved : "en";
    } catch { return "en"; }
  });
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [state, setState] = useState(() => freshTournament([]));
  const [realtimeStatus, setRealtimeStatus] = useState("connecting");
  const [remoteReady, setRemoteReady] = useState(false);
  const dirtyRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try { window.localStorage.setItem("silver-belt-language", language); } catch {}
    document.documentElement.lang = language;
  }, [language]);


  useEffect(() => {
    let active = true;
    let supabase = null;
    let channel = null;
    let refreshTimer = null;

    async function refreshSharedTournament() {
      const response = await fetch("/api/tournament", { cache: "no-store" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Could not load the shared tournament.");
      if (active && payload.state) {
        dirtyRef.current = false;
        setState({
          ...freshTournament([]),
          ...payload.state,
          teams: Array.isArray(payload.state.teams) ? payload.state.teams : [],
          bouts: payload.state.bouts || {}
        });
        setRemoteReady(true);
      }
    }

    async function connectToSharedTournament() {
      try {
        setRealtimeStatus("connecting");
        const configResponse = await fetch("/api/tournament-config", { cache: "no-store" });
        const config = await configResponse.json().catch(() => ({}));
        if (!configResponse.ok || !config.url || !config.anonKey) {
          throw new Error(config.error || "Supabase configuration is missing.");
        }

        supabase = createClient(config.url, config.anonKey, {
          auth: { persistSession: false, autoRefreshToken: false }
        });

        await refreshSharedTournament();
        if (!active) return;

        channel = supabase
          .channel("silver-belt-tournament-live")
          .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "tournament_revision",
            filter: `id=eq.${TOURNAMENT_ROW_ID}`
          }, () => {
            if (!active || dirtyRef.current) return;
            if (refreshTimer) clearTimeout(refreshTimer);
            refreshTimer = setTimeout(() => {
              refreshSharedTournament().catch(() => {
                if (active) setRealtimeStatus("offline");
              });
            }, 120);
          })
          .subscribe(status => {
            if (!active) return;
            if (status === "SUBSCRIBED") {
              setRealtimeStatus("live");
            } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
              setRealtimeStatus("offline");
            }
          });
      } catch (error) {
        if (active) {
          setRemoteReady(false);
          setRealtimeStatus("setup-needed");
          console.warn("Shared tournament connection:", error.message);
        }
      }
    }

    connectToSharedTournament();

    fetch("/api/steward", { method: "GET", credentials: "same-origin", cache: "no-store" })
      .then(response => response.ok ? response.json() : { authenticated: false })
      .then(data => { if (active) setAdminUnlocked(Boolean(data.authenticated)); })
      .catch(() => { if (active) setAdminUnlocked(false); });

    return () => {
      active = false;
      if (refreshTimer) clearTimeout(refreshTimer);
      if (supabase && channel) supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!remoteReady || !adminUnlocked || !dirtyRef.current) return undefined;
    const snapshot = state;
    const timer = setTimeout(async () => {
      setRealtimeStatus("saving");
      try {
        const response = await fetch("/api/tournament", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state: snapshot })
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || "The tournament could not be saved.");
        if (stateRef.current === snapshot) {
          dirtyRef.current = false;
          setRealtimeStatus("live");
        }
      } catch (error) {
        setRealtimeStatus("save-error");
        console.error("Tournament save failed:", error);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [state, adminUnlocked, remoteReady]);

  async function openStewardOffice() {
    try {
      const response = await fetch("/api/steward", { method: "GET", credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (response.ok && data.authenticated) {
        setAdminUnlocked(true);
        setAdminOpen(true);
        return;
      }
    } catch {
      // The PIN screen remains available; it will explain if server setup is incomplete.
    }
    setPin("");
    setPinError("");
    setPinOpen(true);
  }

  async function unlockStewardOffice(event) {
    event.preventDefault();
    if (!/^[0-9]{4}$/.test(pin)) {
      setPinError(tr(language,"Enter all four digits of the steward's PIN."));
      return;
    }
    setPinLoading(true);
    setPinError("");
    try {
      const response = await fetch("/api/steward", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unlock", pin })
      });
      const data = await response.json();
      if (!response.ok || !data.authenticated) {
        setPinError(tr(language,data.error || "The PIN was not accepted."));
        return;
      }
      setAdminUnlocked(true);
      setPinOpen(false);
      setAdminOpen(true);
      setPin("");
    } catch {
      setPinError(tr(language,"The Steward's Office could not be reached. Please try again."));
    } finally {
      setPinLoading(false);
    }
  }

  async function lockStewardOffice() {
    if (dirtyRef.current && remoteReady) {
      try {
        const snapshot = stateRef.current;
        const saveResponse = await fetch("/api/tournament", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state: snapshot })
        });
        if (saveResponse.ok && stateRef.current === snapshot) dirtyRef.current = false;
      } catch {
        setRealtimeStatus("save-error");
      }
    }
    try {
      await fetch("/api/steward", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "lock" })
      });
    } catch {
      // Closing the panel locally still hides the office if the network is unavailable.
    } finally {
      setAdminOpen(false);
      setAdminUnlocked(false);
      setPin("");
      setPinError("");
    }
  }

  const teams = state.teams || [];
  const hasDraw = Boolean(state.drawPublished && state.drawOrder?.length === 8);
  const championId = getChampion(state);
  const teamById = id => teams.find(team => team.id === id);

  function updateTournament(updater) {
    dirtyRef.current = true;
    setRealtimeStatus("saving");
    setState(updater);
  }

  function updateTeam(id, patch) {
    updateTournament(current => ({ ...current, teams: current.teams.map(team => team.id === id ? { ...team, ...patch } : team) }));
  }
  function updatePlayer(teamId, playerIndex, patch) {
    updateTournament(current => ({
      ...current,
      teams: current.teams.map(team => team.id === teamId
        ? { ...team, players: team.players.map((player, index) => index === playerIndex ? { ...player, ...patch } : player) }
        : team)
    }));
  }
  function addTeam() {
    if (teams.length >= 8 || hasDraw) return;
    updateTournament(current => ({ ...current, teams: [...current.teams, { id: crypto.randomUUID(), name: "", players: [makeBlankPlayer(""), makeBlankPlayer("")] }] }));
  }
  function removeTeam(id) {
    if (hasDraw) return;
    updateTournament(current => ({ ...current, teams: current.teams.filter(team => team.id !== id) }));
  }
  async function uploadCrest(teamId, playerIndex, file) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return alert(tr(language,"Please choose a PNG, JPG or WebP image."));
    if (file.size > 8 * 1024 * 1024) return alert(tr(language,"Please choose an image smaller than 8 MB."));
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 320 / bitmap.width, 420 / bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.82));
      if (!blob) throw new Error("Image conversion failed");
      const reader = new FileReader();
      reader.onload = () => updatePlayer(teamId, playerIndex, { crest: reader.result });
      reader.readAsDataURL(blob);
    } catch {
      alert(tr(language,"This image could not be processed. Please try a PNG, JPG or WebP file."));
    }
  }
  function publishDraw() {
    if (teams.length < 1 || teams.length > 8) return alert(tr(language,"The draw requires at least one company and no more than eight."));
    const incomplete = teams.some(team =>
      !team.name.trim() ||
      team.players.some(player => !player.name.trim())
    );
    if (incomplete) return alert(tr(language,"Every company needs a name and two fighter names. Coat-of-arms images are optional."));
    if (hasDraw && !window.confirm(tr(language,"A draw already exists. Replace it and erase all recorded results?"))) return;
    const drawOrder = createDrawOrder(teams);
    updateTournament(current => ({ ...current, drawOrder, drawPublished: true, bouts: {}, champion: null, drawId: new Date().toISOString() }));
    setView("bracket");
  }
  function recordBoutWinner(matchId, duelKey, teamId, playerIndex) {
    const pair = getMatchPair(state, matchId);
    if (!pair.every(Boolean) || !pair.includes(teamId)) return;
    const record = state.bouts?.[matchId] || {};
    if (duelKey === "first" || duelKey === "second") {
      const pairings = getDuelPairings(state, matchId, pair);
      const isAssignedFighter = pairings[duelKey].some(contestant =>
        contestant.teamId === teamId && contestant.playerIndex === playerIndex
      );
      if (!isAssignedFighter) return;
    } else if (duelKey === "decider") {
      const first = record.first;
      const second = record.second;
      const isSplit = first && second && first.teamId !== second.teamId;
      const isActualWinner = [first, second].some(entry =>
        entry && entry.teamId === teamId && entry.playerIndex === playerIndex
      );
      if (!isSplit || !isActualWinner) return;
    } else {
      return;
    }

    updateTournament(current => {
      const nextBouts = { ...(current.bouts || {}) };
      const nextRecord = { ...(nextBouts[matchId] || {}) };
      nextRecord.pairingFlip = getPairingFlip(current, matchId, pair);
      nextRecord[duelKey] = { teamId, playerIndex };
      if (duelKey !== "decider") delete nextRecord.decider;
      nextBouts[matchId] = nextRecord;
      (DESCENDANTS[matchId] || []).forEach(id => delete nextBouts[id]);
      const next = { ...current, bouts: nextBouts };
      next.champion = getChampion(next);
      return next;
    });
  }
  function resetTournament() {
    if (!window.confirm(tr(language,"Clear the draw and all match results? Company registrations will be preserved."))) return;
    updateTournament(current => ({ ...current, drawPublished: false, drawOrder: null, bouts: {}, champion: null, drawId: null }));
  }
  function resetAll() {
    if (!window.confirm(tr(language,"Delete all eight company registrations, the draw and every recorded result?"))) return;
    updateTournament(freshTournament([]));
  }

  return <div className="site-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={event => { event.preventDefault(); setView("home"); }}>
        <span className="brand-mark"><img className="brand-crest" src="/silver-belt-crest.webp" alt="Silver Belt heraldic crest"/></span>
        <span><strong>THE SILVER BELT</strong><small>TOURNAMENT OF ARMS</small></span>
      </a>
      <nav>
        <button className={view === "home" ? "nav-link active" : "nav-link"} onClick={() => setView("home")}>{tr(language,"The Lists")}</button>
        <button className={view === "bracket" ? "nav-link active" : "nav-link"} onClick={() => setView("bracket")}>{tr(language,"The Draw")}</button>
        <button className={view === "houses" ? "nav-link active" : "nav-link"} onClick={() => setView("houses")}>{tr(language,"The Companies")}</button>
        <button className={view === "rules" ? "nav-link active" : "nav-link"} onClick={() => setView("rules")}>{tr(language,"The Rules")}</button>
        <button className={view === "prize" ? "nav-link active" : "nav-link"} onClick={() => setView("prize")}>{tr(language,"Prize")}</button>
      </nav>
      <div className="language-switcher">
        <button type="button" className="language-current" aria-label="Change language" aria-expanded={languageMenuOpen} onClick={() => setLanguageMenuOpen(open => !open)}>
          <LanguageFlag language={language}/>
          <b>{(LANGUAGE_OPTIONS.find(option => option.id === language) || LANGUAGE_OPTIONS[0]).code}</b>
          <span className="language-chevron">⌄</span>
        </button>
        {languageMenuOpen && <div className="language-menu">
          {LANGUAGE_OPTIONS.map(option => <button type="button" key={option.id} className={language === option.id ? "language-option selected" : "language-option"} onClick={() => { setLanguage(option.id); setLanguageMenuOpen(false); }}>
            <LanguageFlag language={option.id}/><b>{option.code}</b><small>{option.label}</small>
          </button>)}
        </div>}
      </div>
      <span className={"live-indicator " + realtimeStatus}><i/>{tr(language,realtimeStatus === "live" ? "LIVE" : realtimeStatus === "saving" ? "SAVING" : realtimeStatus === "save-error" ? "SYNC ERROR" : realtimeStatus === "setup-needed" ? "SETUP NEEDED" : realtimeStatus === "offline" ? "OFFLINE" : "CONNECTING")}</span>
      <button className="steward-button" onClick={openStewardOffice}><Settings size={15}/> {tr(language,"Steward's office")}</button>
    </header>

    {view === "home" && <main>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><span/> {tr(language,"A CHAMPIONSHIP OF ARMS")} <span/></div>
          <h1><em>The Silver Belt</em><br/>Tournament</h1>
          <p className="hero-subtitle">{tr(language,"Eight companies. Sixteen competitors. One champion.")}</p>
          <p className="hero-copy">{tr(language,"A contest of skill and honour, conducted in the lists under the rules of the tournament.")}</p>
          <button className="primary-button" onClick={() => setView(hasDraw ? "bracket" : "houses")}>{tr(language,"Enter the tournament")} <ChevronRight size={16}/></button>
        </div>
        <div className="hero-caption">{tr(language,"THE TOURNAMENT LISTS · A HISTORICAL MANNER, C. 1500")}</div>
      </section>
      <section className="intro-grid">
        <div><span className="section-kicker">{tr(language,"THE CHAMPIONSHIP")}</span><h2>{tr(language,"A trial in the lists")}</h2><p>{tr(language,"Each company fields two fighters. A random pairing draw decides which opponents meet in the two opening duels. If the score is level at 1–1, the two opening-duel winners meet in a deciding fight. The company whose fighter wins that duel advances.")}</p></div>
        <div className="fact-card"><div className="fact"><strong>08</strong><span>{tr(language,"COMPANIES")}</span></div><div className="fact"><strong>16</strong><span>{tr(language,"COMPETITORS")}</span></div><div className="fact"><strong>02</strong><span>{tr(language,"DEFEATS TO ELIMINATION")}</span></div></div>
      </section>
      <section className="home-actions">
        <button className="action-card" onClick={() => setView("bracket")}><Swords/><span><b>{tr(language,"View the draw")}</b><small>{tr(language,hasDraw ? "See the published matches" : "The first draw has not yet been made")}</small></span><ChevronRight/></button>
        <button className="action-card" onClick={() => setView("houses")}><Shield/><span><b>{tr(language,"Meet the companies")}</b><small>{tr(language,"Names and the individual arms of all sixteen fighters")}</small></span><ChevronRight/></button>
      </section>
    </main>}

    {view === "houses" && <main className="page-wrap">
      <PageHeading language={language} icon={<Shield/>} kicker="THE COMPANIES" title="Companies entered" text="Each company fields two fighters. Each fighter bears the arms of their own House; the pair need not share a House."/>
      <div className="house-grid">{Array.from({ length: 8 }, (_, index) => teams[index] ? <HouseCard key={teams[index].id} team={teams[index]} index={index} language={language}/> : <EmptyCompanyCard key={"empty-company-" + index} index={index} language={language}/>)}</div>
    </main>}

    {view === "rules" && <main className="page-wrap rules-page">
      <PageHeading language={language} icon={<ScrollText/>} kicker="THE TOURNAMENT CHARTER" title="The Laws of the Arena" text="Let every Company and champion heed these articles, by which each contest shall be governed."/>
      <section className="law-list">
        <article className="law-article">
          <div className="law-number">I</div>
          <div className="law-content">
            <h2>{tr(language,"The Making of a Company")}</h2>
            <p>{tr(language,"Two fighters shall join their strength and enter the tournament as one Company. Whether they hail from the same House or from different Houses matters not; once entered, they shall stand together beneath the banner of their Company, sharing both victory and defeat.")}</p>
            <p className="law-mechanics">{tr(language,"(A Company is a team of two fighters. Its members do not need to belong to the same House.)")}</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">II</div>
          <div className="law-content">
            <h2>{tr(language,"The Drawing of Opponents")}</h2>
            <p>{tr(language,"When two Companies are called to the arena, the names of their champions shall be drawn by lot. Thus shall the adversaries of the first encounter be determined, without favour to either house.")}</p>
            <p>{tr(language,"Should any place in the draw remain without an opposing Company, the Company assigned to it shall pass directly to the next round without contest. This passage is called a bye. If only one Company enters the lists, it shall be proclaimed champion by default.")}</p>
            <p className="law-mechanics">{tr(language,"(A bye is an automatic advancement, not a duel victory or a defeat; it adds no loss to the Company's record.)")}</p>
            <p className="law-mechanics">{tr(language,"(The two individual pairings are selected randomly before the encounter and remain unchanged throughout it.)")}</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">III</div>
          <div className="law-content">
            <h2>{tr(language,"The Measure of a Victory")}</h2>
            <p>{tr(language,"Let no herald proclaim a victor whilst both champions remain standing. The first whose strength is wholly spent shall be declared defeated, and his adversary shall receive the honour of victory. Such a defeat shall carry no stain of dishonour upon the fallen.")}</p>
            <p className="law-mechanics">{tr(language,"(The first fighter whose life bar reaches 0% loses the duel. The opponent is declared the winner.)")}</p>
            <p>{tr(language,"Should the two Companies each claim one victory, their surviving champions shall return to the field. This final contest shall settle which house may proceed.")}</p>
            <p className="law-mechanics">{tr(language,"(The first two duels produce a score of either 2–0 or 1–1. In the latter case, their two winners face one another in a deciding duel. Its victor secures advancement for their Company, 2–1.)")}</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">IV</div>
          <div className="law-content">
            <h2>{tr(language,"When the Lists Are Stayed")}</h2>
            <p>{tr(language,"Should the contest be halted before either champion is brought to the end of his strength, let no victory be claimed and no shame be laid upon either fighter. The Marshal shall call a pause, that the cause may be examined and all faulty equipment made sound: a damaged blade replaced, a loosened strap secured, armour adjusted, and every other necessary repair attended. When both champions are ready, the same duel shall resume, and the matter shall remain undecided until one fighter is brought to defeat.")}</p>
            <p className="law-mechanics">{tr(language,"(If the duel stops in game before either life bar reaches 0%, no result is recorded. Treat the interruption as an equipment or setup issue: inspect, repair or adjust what is needed, then resume the same duel. The duel ends only when one fighter's life bar reaches 0%.)")}</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">V</div>
          <div className="law-content">
            <h2>{tr(language,"The Price of Defeat")}</h2>
            <p>{tr(language,"Fortune may turn against even the worthiest of houses. A Company overcome in the upper course shall not yet abandon its hopes, but descend to the lower course, where one final opportunity for glory remains. Yet should defeat find it there once more, its banner shall be withdrawn and its tournament ended.")}</p>
            <p className="law-mechanics">{tr(language,"(The tournament follows double elimination. A first loss sends a Company from the Winners Bracket to the Losers Bracket. A second loss eliminates it.)")}</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">VI</div>
          <div className="law-content">
            <h2>{tr(language,"The Last Claim to Glory")}</h2>
            <p>{tr(language,"The Company that survives the Winners Bracket shall reach the final encounter without having suffered defeat. Its opposing house shall arrive from the Losers Bracket, carrying one defeat already upon its record.")}</p>
            <p>{tr(language,"Should the latter prevail in the first final encounter, the contest shall be summoned anew. Neither house shall then possess an advantage of remaining undefeated, and the final meeting shall decide the champion beyond dispute.")}</p>
            <p className="law-mechanics">{tr(language,"(If the Winners Bracket finalist wins the first Grand Final, it becomes champion. If the Losers Bracket finalist wins, a second Grand Final is played. Both Companies then have one defeat, and the winner of the second encounter is crowned champion.)")}</p>
          </div>
        </article>
      </section>
      <div className="rules-closing">
        <span/>
        <p>{tr(language,"Thus are the laws proclaimed. Let each champion enter the lists in honour.")}</p>
        <span/>
      </div>
    </main>}

    {view === "prize" && <main className="page-wrap prize-page">
      <PageHeading language={language} icon={<Trophy/>} kicker="THE TOURNAMENT PRIZE" title="The Silver Belt" text="Two matching belts, made for the two champions of the victorious Company."/>
      <section className="prize-showcase">
        <figure className="prize-image-frame">
          <div className="prize-main-image-wrap">
            <img className="prize-image" src="/silver-belt-prize-verified.webp" alt={tr(language,"Two ornate silver belts displayed on navy velvet")}/>
          </div>
          <div className="prize-gallery-divider" aria-hidden="true">
            <span/>
            <Shield size={18} strokeWidth={1.5}/>
            <span/>
          </div>
          <div className="prize-detail-gallery" aria-label="Details of the Silver Belts">
            <div className="prize-detail-card">
              <div className="prize-detail-crop">
                <img className="prize-detail-image prize-detail-image-plaques" src="/silver-belt-detail-plaques-closeup.webp" alt={tr(language,"Finely worked silver plates set around the belt")} loading="lazy"/>
              </div>
              <span>{tr(language,"SILVER PLAQUES")}</span>
            </div>
            <div className="prize-detail-card">
              <div className="prize-detail-crop">
                <img className="prize-detail-image prize-detail-image-clasp" src="/silver-belt-prize-verified.webp" alt={tr(language,"An ornate fastening in matching silver")} loading="lazy"/>
              </div>
              <span>{tr(language,"MASTER-CRAFTED CLASP")}</span>
            </div>
            <div className="prize-detail-card">
              <div className="prize-detail-crop">
                <img className="prize-detail-image prize-detail-image-leather" src="/silver-belt-detail-crimson.webp" alt={tr(language,"Deep red leather band")} loading="lazy"/>
              </div>
              <span>{tr(language,"CRIMSON LEATHER")}</span>
            </div>
          </div>
          <figcaption className="prize-image-caption"><span>{tr(language,"THE CHAMPIONS' REWARD")}</span></figcaption>
        </figure>
        <div className="prize-presentation">
          <div className="prize-medallion"><Trophy size={22}/></div>
          <span className="section-kicker">{tr(language,"A PAIR OF CHAMPIONS' BELTS")}</span>
          <h2>{tr(language,"Two champions. One Company. Two Silver Belts.")}</h2>
          <p>{tr(language,"At the close of the Grand Final, each champion of the victorious Company shall receive one of these two matching belts.")}</p>
          <p>{tr(language,"Each belt is fashioned in crimson leather, adorned with finely worked silver plaques and a master-crafted silver fastening.")}</p>
          <div className="prize-details">
            <div className="prize-detail"><span>01</span><b>{tr(language,"CRIMSON LEATHER")}</b><small>{tr(language,"Deep red leather band")}</small></div>
            <div className="prize-detail"><span>02</span><b>{tr(language,"SILVER PLAQUES")}</b><small>{tr(language,"Finely worked silver plates set around the belt")}</small></div>
            <div className="prize-detail"><span>03</span><b>{tr(language,"MASTER-CRAFTED CLASP")}</b><small>{tr(language,"An ornate fastening in matching silver")}</small></div>
          </div>
          <div className="prize-presentation-rule"><span/><p>{tr(language,"One belt for each champion, awarded in honour of their Company's victory.")}</p><span/></div>
        </div>
      </section>
    </main>}

    {view === "bracket" && <main className="page-wrap bracket-page">
      <PageHeading language={language} icon={<Swords/>} kicker="THE COURSE OF THE TOURNAMENT" title="The draw" text="Up to eight companies are drawn into the bracket. An unfilled opponent place is a bye: the company advances automatically, without a duel victory or defeat being recorded. Each encounter between two companies has two randomly assigned individual pairings. If each company wins one duel, the two duel winners meet in a deciding fight. A first team defeat sends a company to the lower bracket; a second team defeat eliminates it."/>
      {!hasDraw && <div className="empty-draw"><Shuffle size={32}/><h3>{tr(language,"The lists await their draw")}</h3><p>{tr(language,"The steward may enter between one and eight companies, each with two named fighters. Empty opponent places are awarded as byes; coats of arms may be added later.")}</p><button className="primary-button" onClick={() => setAdminOpen(true)}>Open steward's office <ChevronRight size={16}/></button></div>}
      {hasDraw && championId && <div className="champion-banner"><Trophy/><div><small>{tr(language,state.teams.length === 1 ? "CHAMPION BY DEFAULT" : "CHAMPION OF THE SILVER BELT")}</small><strong>{teamById(championId)?.name}</strong></div></div>}
      <Bracket state={state} teamById={teamById} language={language}/>
    </main>}

    {pinOpen && <PinGate language={language} pin={pin} setPin={value => setPin(value.replace(/[^0-9]/g, "").slice(0, 4))} error={pinError} loading={pinLoading} onSubmit={unlockStewardOffice} onClose={() => { setPinOpen(false); setPin(""); setPinError(""); }}/>}
    {adminOpen && adminUnlocked && <AdminPanel language={language} teams={teams} state={state} hasDraw={hasDraw} remoteReady={remoteReady} realtimeStatus={realtimeStatus} onClose={lockStewardOffice} onUpdate={updateTeam} onUpdatePlayer={updatePlayer} onAdd={addTeam} onRemove={removeTeam} onUpload={uploadCrest} onDraw={publishDraw} onReset={resetTournament} onResetAll={resetAll} onRecordBout={recordBoutWinner} teamById={teamById}/>}
    <footer><div className="footer-rule"/><span>THE SILVER BELT TOURNAMENT</span><small>{tr(language,"A tournament record in a historical manner · c. 1500")}</small></footer>
  </div>;
}

function PinGate({ pin, setPin, error, loading, onSubmit, onClose, language = "en" }) {
  return <div className="pin-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="pin-panel" onSubmit={onSubmit}>
      <button className="pin-close" type="button" onClick={onClose} aria-label={tr(language,"Close")}>×</button>
      <div className="pin-emblem"><Shield size={31} strokeWidth={1.2}/></div>
      <span className="section-kicker">{tr(language,"RESTRICTED ACCESS")}</span>
      <h2>{tr(language,"The Steward's Office")}</h2>
      <p>{tr(language,"Enter the four-digit steward's seal to continue.")}</p>
      <label className="pin-input-label" htmlFor="steward-pin">{tr(language,"FOUR-DIGIT PIN")}</label>
      <input id="steward-pin" className="pin-input" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="one-time-code" autoFocus value={pin} onChange={event => setPin(event.target.value)} placeholder="••••" aria-describedby={error ? "pin-error" : undefined}/>
      {error && <div className="pin-error" id="pin-error">{error}</div>}
      <button className="primary-button pin-submit" type="submit" disabled={loading || pin.length !== 4}>{tr(language,loading ? "Checking..." : "Unlock the office")} <ChevronRight size={15}/></button>
      <div className="pin-footnote">{tr(language,"The lists remain open to all visitors.")}</div>
    </form>
  </div>;
}

function PageHeading({ icon, kicker, title, text, language = "en" }) {
  return <div className="page-heading"><div className="heading-icon">{icon}</div><div><span className="section-kicker">{tr(language,kicker)}</span><h1>{tr(language,title)}</h1><p>{tr(language,text)}</p></div></div>;
}

function FighterPortrait({ player, compact = false, language = "en" }) {
  return <div className={compact ? "fighter-portrait compact" : "fighter-portrait"}>
    <div className="fighter-crest">
      {player?.crest ? <img src={player.crest} alt={(player.name || tr(language,"Fighter")) + " · " + tr(language,"coat of arms")}/> : <Shield size={compact ? 14 : 31} strokeWidth={1}/>}
    </div>
    <span>{player?.name || tr(language,"Unnamed fighter")}</span>
    {typeof player?.house === "string" && player.house.trim() && <small className="fighter-house">{tr(language,"HOUSE OF")} {player.house.trim()}</small>}
  </div>;
}

function EmptyFighterPortrait({ fighterIndex, language = "en" }) {
  return <div className="fighter-portrait empty-fighter-portrait">
    <div className="fighter-crest empty-fighter-crest"><Shield size={29} strokeWidth={1}/></div>
    <span>{tr(language,"FIGHTER")} {fighterIndex + 1}</span>
    <small>{tr(language,"House and arms awaiting")}</small>
  </div>;
}

function EmptyCompanyCard({ index, language = "en" }) {
  return <article className="house-card empty-company-card">
    <div className="house-number">{tr(language,"COMPANY")} {String(index + 1).padStart(2, "0")}</div>
    <h3>{tr(language,"Awaiting company entry")}</h3>
    <div className="house-rule"/>
    <div className="house-fighters">
      <EmptyFighterPortrait fighterIndex={0} language={language}/>
      <EmptyFighterPortrait fighterIndex={1} language={language}/>
    </div>
  </article>;
}

function HouseCard({ team, index, language = "en" }) {
  return <article className="house-card">
    <div className="house-number">{tr(language,"COMPANY")} {String(index + 1).padStart(2, "0")}</div>
    <h3>{team.name || tr(language,"Unnamed company")}</h3>
    <div className="house-rule"/>
    <div className="house-fighters">{team.players.map((player, fighterIndex) => <FighterPortrait key={fighterIndex} player={player} language={language}/>)}</div>
  </article>;
}

function Bracket({ state, teamById, language = "en" }) {
  const winnerSlots = [
    [{ id: "W1-0", row: 1 }, { id: "W1-1", row: 3 }, { id: "W1-2", row: 5 }, { id: "W1-3", row: 7 }],
    [{ id: "W2-0", row: 2 }, { id: "W2-1", row: 6 }],
    [{ id: "W3-0", row: 4 }, { kind: "note", row: 5, message: "Losing company drops to the Losers Bracket Final" }],
    [{ id: "GF1-0", row: 4 }, ...(getMatchPair(state, "GF2-0").every(Boolean) ? [{ id: "GF2-0", row: 5 }] : [])]
  ];
  const loserSlots = [
    [{ id: "L1-0", row: 1 }, { id: "L1-1", row: 3 }],
    [{ id: "L2-0", row: 1 }, { id: "L2-1", row: 3 }],
    [{ id: "L3-0", row: 2 }],
    [{ id: "L4-0", row: 2 }, { kind: "note", row: 3 }]
  ];
  return <div className="bracket-board">
    <BracketLane
      className="winner-lane"
      label="WINNERS BRACKET"
      description="Victory advances a company through the upper course."
      headings={["WB QUARTER-FINALS", "WB SEMI-FINALS", "WB FINAL", "GRAND FINAL"]}
      language={language}
      slots={winnerSlots}
      wireType="winners"
      state={state}
      teamById={teamById}
    />
    <BracketLane
      className="loser-lane"
      label="LOSERS BRACKET"
      description="A first defeat drops a company here. A second defeat ends its tournament."
      headings={["LB R1 · DROP-IN", "LB R2 · DROP-IN", "LB R3 · CONSOLATION", "LB FINAL · GRAND FINAL PATH"]}
      language={language}
      slots={loserSlots}
      wireType="losers"
      state={state}
      teamById={teamById}
    />
    <div className="bracket-key"><span className="key-line"/><span>{tr(language,"Advancement")}</span><span className="key-line dashed"/><span>{tr(language,"Entry to the grand final")}</span></div>
    <aside className="bracket-note"><ScrollText/><div><b>{tr(language,"Order of combat")}</b><p>{tr(language,"Victors advance in the upper course. The first defeat sends a company to the lower course, where it may continue. A second defeat eliminates it. If the lower-course champion wins the first grand final, a deciding final is held because both finalists then have one defeat.")}</p></div></aside>
  </div>;
}

function BracketLane({ className, label, description, headings, slots, wireType, state, teamById, language = "en" }) {
  const paths = wireType === "winners"
    ? [
      "M364 50 H371 V166 H378", "M364 282 H371 V166 H378",
      "M364 514 H371 V630 H378", "M364 746 H371 V630 H378",
      "M742 166 H749 V398 H756", "M742 630 H749 V398 H756",
      "M1120 398 H1134"
    ]
    : [
      "M364 67.6 H378", "M364 381.1 H378",
      "M742 67.6 H749 V224.4 H756", "M742 381.1 H749 V224.4 H756",
      "M1120 224.4 H1134"
    ];
  return <section className={"bracket-lane " + className}>
    <div className="lane-heading"><span className="lane-ornament">{wireType === "winners" ? "✦" : "✥"}</span><div><h2>{tr(language,label)}</h2><p>{tr(language,description)}</p></div></div>
    <div className="bracket-scroll">
      <div className="bracket-canvas">
        <div className="stage-headings">{headings.map((heading, index) => <div key={index}>{tr(language,heading)}</div>)}</div>
        <div className="bracket-columns">
          <svg className="bracket-wires" viewBox={wireType === "winners" ? "0 0 1500 796" : "0 0 1500 448.8"} preserveAspectRatio="none" aria-hidden="true">
            {paths.map((path, index) => <path key={index} d={path} className={(wireType === "winners" && index === 6) ? "wire wire-final" : "wire"}/>)}
          </svg>
          {slots.map((stageSlots, stageIndex) => <div className="bracket-stage" key={stageIndex}>
            <div className="stage-track">
              {Array.from({ length: wireType === "winners" ? 7 : 4 }, (_, rowIndex) => {
                const slot = stageSlots.find(item => item.row === rowIndex + 1);
                if (!slot) return <div className="stage-empty" key={rowIndex} style={{ gridRow: rowIndex + 1 }}/>;
                if (slot.kind === "note") return <div className="grand-final-feed" key={rowIndex} style={{ gridRow: rowIndex + 1 }}><ArrowUpRight size={16}/><span>{tr(language,slot.message || "Lower bracket winner advances to the grand final")}</span></div>;
                const pair = getMatchPair(state, slot.id);
                const winner = getMatchWinner(state, slot.id);
                const loser = getMatchLoser(state, slot.id);
                return <BracketMatch key={slot.id} id={slot.id} pair={pair} winner={winner} loser={loser} record={state.bouts?.[slot.id] || {}} state={state} teamById={teamById} language={language} style={{ gridRow: rowIndex + 1 }}/>;
              })}
            </div>
          </div>)}
        </div>
      </div>
    </div>
  </section>;
}

function fighterFor(teamById, teamId, playerIndex) {
  return teamById(teamId)?.players?.[playerIndex] || { name: "Fighter", crest: "" };
}

function BracketBout({ label, contestants, result, teamById, language = "en" }) {
  if (!contestants || contestants.length !== 2 || !contestants.every(Boolean)) return null;
  const winningTeam = result ? teamById(result.teamId) : null;
  const winningFighter = result
    ? fighterFor(teamById, result.teamId, result.playerIndex)
    : null;

  return <div className={"bracket-bout" + (result ? " recorded" : "")}>
    <div className="bracket-bout-heading">
      <strong>{tr(language,label)}</strong>
      <span>{result ? tr(language,"VICTORY") + " · " + (winningFighter?.name || winningTeam?.name || tr(language,"Winner")) : tr(language,"AWAITING RESULT")}</span>
    </div>
    <div className="bracket-bout-sides">
      {contestants.map((contestant, index) => {
        const team = teamById(contestant.teamId);
        const fighter = fighterFor(teamById, contestant.teamId, contestant.playerIndex);
        const isWinner = Boolean(result
          && result.teamId === contestant.teamId
          && result.playerIndex === contestant.playerIndex);
        const isLoser = Boolean(result && !isWinner);
        return <React.Fragment key={contestant.teamId + "-" + contestant.playerIndex}>
          <div className={"bracket-bout-side" + (isWinner ? " victor" : "") + (isLoser ? " defeated" : "")}>
            <span className="bracket-bout-crest">
              {fighter.crest ? <img src={fighter.crest} alt=""/> : <Shield size={12}/>}
            </span>
            <span className="bracket-bout-identity">
              <strong>{fighter.name || tr(language,"Unnamed fighter")}</strong>
              <small>{team?.name || tr(language,"Company")}</small>
            </span>
            {isWinner && <span className="bracket-bout-mark">{tr(language,"WON")}</span>}
            {isLoser && <span className="bracket-bout-mark lost">{tr(language,"LOST")}</span>}
          </div>
          {index === 0 && <span className="bracket-bout-versus">{tr(language,"VS")}</span>}
        </React.Fragment>;
      })}
    </div>
  </div>;
}

function BracketByeAdvance({ teamId, teamById, language = "en" }) {
  const team = teamById(teamId);
  return <div className="bracket-bye-advance">
    <span className="bracket-bye-label">{tr(language,"BYE")}</span>
    <strong>{team?.name || tr(language,"Company")}</strong>
    <small>{tr(language,"ADVANCES BY DEFAULT")}</small>
    <em>{tr(language,"NO DUEL OR DEFEAT RECORDED")}</em>
  </div>;
}

function matchStatus(pair, record, winner, teamById, language = "en") {
  if (pair.filter(Boolean).length === 1 && winner) return (teamById(winner)?.name || tr(language,"Company")) + " · " + tr(language,"BYE") + " · " + tr(language,"ADVANCES BY DEFAULT");
  if (pair.every(item => !item)) return tr(language,"NO COMPANY ENTERED"); 
  if (!pair.every(Boolean)) return tr(language,"AWAITING PAIRING");
  const first = record.first;
  const second = record.second;
  const sameWinner = first && second && first.teamId === second.teamId;
  const split = first && second && first.teamId !== second.teamId;
  if (winner) {
    return (teamById(winner)?.name || tr(language,"Company")) + " " + tr(language,"ADVANCES") + (sameWinner ? " · 2–0" : " · 2–1");
  }
  if (split) return tr(language,"LEVEL AT 1–1 · DECIDING DUEL");
  if (first || second) return tr(language,"ONE OF TWO DUELS RECORDED");
  return tr(language,"TWO INDIVIDUAL DUELS");
}

function BracketPendingDraw({ language = "en" }) {
  return <div className="bracket-pending-draw">
    <div className="bracket-pending-side"><Shield size={17}/><span>{tr(language,"Company")}</span></div>
    <div className="bracket-pending-versus">{tr(language,"VS")}</div>
    <div className="bracket-pending-side"><Shield size={17}/><span>{tr(language,"Company")}</span></div>
    <small>{tr(language,"AWAITING RANDOM DRAW")}</small>
  </div>;
}

function BracketMatch({ id, pair, winner, loser, record, state, teamById, language = "en", style }) {
  const awaitingDraw = !state.drawPublished;
  const hasPair = pair.every(Boolean);
  const entrantCount = pair.filter(Boolean).length;
  const isBye = entrantCount === 1 && Boolean(winner);
  const isEmpty = entrantCount === 0 && isMatchResolved(state, id);
  const pairings = hasPair
    ? getDuelPairings(state, id, pair)
    : { first: [], second: [] };
  const split = Boolean(record.first && record.second && record.first.teamId !== record.second.teamId);
  const sameWinner = Boolean(record.first && record.second && record.first.teamId === record.second.teamId);
  return <article className={"match-card" + (awaitingDraw ? " match-card-pending" : "")} style={style}>
    <div className="match-label">{tr(language,MATCH_LABELS[id])}</div>
    {awaitingDraw && <BracketPendingDraw language={language}/>}
    {!awaitingDraw && hasPair && <>
      <BracketBout language={language} label="DUEL I" contestants={pairings.first} result={record.first} teamById={teamById}/>
      <BracketBout language={language} label="DUEL II" contestants={pairings.second} result={record.second} teamById={teamById}/>
      {split
        ? <BracketBout language={language} label="DECIDING DUEL · WINNERS MEET" contestants={[record.first, record.second]} result={record.decider} teamById={teamById}/>
        : <div className={"bracket-decider-note" + (sameWinner ? " not-needed" : "")}>
            {sameWinner
              ? tr(language,"NO DECIDER") + " · " + (teamById(record.first.teamId)?.name || tr(language,"Company")) + " " + tr(language,"WON BOTH DUELS")
              : tr(language,"DECIDER ONLY IF THE SCORE IS 1–1")}
          </div>}
      <div className="match-status">{matchStatus(pair, record, winner, teamById, language)}</div>
    </>}
    {!awaitingDraw && isBye && <BracketByeAdvance teamId={winner} teamById={teamById} language={language}/>}
    {!awaitingDraw && !hasPair && !isBye && <div className={"match-status" + (isEmpty ? " match-not-required" : "")}>{isEmpty ? tr(language,"NO COMPANY ENTERED") : tr(language,"AWAITING PRECEDING RESULTS")}</div>}
  </article>;
}


function BoutChoice({ matchId, duelKey, contestant, teamById, selected, onRecord, language = "en" }) {
  const team = teamById(contestant.teamId);
  const fighter = fighterFor(teamById, contestant.teamId, contestant.playerIndex);
  return <button
    type="button"
    className={"bout-choice" + (selected ? " selected" : "")}
    onClick={() => onRecord(matchId, duelKey, contestant.teamId, contestant.playerIndex)}
  >
    <span className="bout-choice-crest">{fighter.crest ? <img src={fighter.crest} alt=""/> : <Shield size={15}/>}</span>
    <span><strong>{fighter.name || tr(language,"Unnamed fighter")}</strong><small>{team?.name || tr(language,"Company")}</small></span>
    {selected && <Flag size={14}/>}
  </button>;
}

function BoutResultEditor({ state, matchId, pair, record, teamById, onRecord, language = "en" }) {
  const pairings = getDuelPairings(state, matchId, pair);
  const split = record.first && record.second && record.first.teamId !== record.second.teamId;
  const sameWinner = record.first && record.second && record.first.teamId === record.second.teamId;

  const duel = (label, key, contestants) => <div className="bout-result">
    <span className="bout-number">{tr(language,label)}</span>
    <div className="bout-choices">
      {contestants.map(contestant => <BoutChoice
        key={contestant.teamId + "-" + contestant.playerIndex}
        matchId={matchId}
        duelKey={key}
        contestant={contestant}
        teamById={teamById}
        selected={record[key]?.teamId === contestant.teamId && record[key]?.playerIndex === contestant.playerIndex}
        onRecord={onRecord}
        language={language}
      />)}
    </div>
  </div>;

  const decidingContestants = split ? [record.first, record.second] : [];
  return <div className="bout-editor">
    {duel("DUEL I · RANDOM PAIRING", "first", pairings.first)}
    {duel("DUEL II · RANDOM PAIRING", "second", pairings.second)}
    {sameWinner && <div className="bout-outcome"><Flag size={13}/> {tr(language,"Both opening duels won.")} {teamById(record.first.teamId)?.name} {tr(language,"advances 2–0.")}</div>}
    {split && <>
      <div className="deciding-divider"><span>{tr(language,"THE DECIDING DUEL")}</span></div>
      {duel("WINNERS OF DUELS I & II", "decider", decidingContestants)}
      {record.decider && <div className="bout-outcome"><Flag size={13}/> {teamById(record.decider.teamId)?.name} {tr(language,"advances 2–1.")}</div>}
    </>}
  </div>;
}

function AdminPanel({ teams, state, hasDraw, remoteReady, realtimeStatus, onClose, onUpdate, onUpdatePlayer, onAdd, onRemove, onUpload, onDraw, onReset, onResetAll, onRecordBout, teamById, language = "en" }) {
  return <div className="drawer-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <aside className="admin-drawer">
      <div className="drawer-head"><div><span className="section-kicker">{tr(language,"PRIVATE ADMINISTRATION")}</span><h2>{tr(language,"Steward's office")}</h2></div><button className="close-button" onClick={onClose} aria-label={tr(language,"Close")}><X/></button></div>
      <p className="drawer-intro">{tr(language,"Register eight companies and their two fighters. Coats of arms are optional. Changes are shared with everyone when the live database is connected.")}</p>
      <div className={"shared-sync-message " + (remoteReady ? "connected" : "disconnected")}>
        <span className="sync-dot"/>
        {remoteReady
          ? realtimeStatus === "save-error" ? tr(language,"The latest change could not be saved. Check the connection before closing.") : tr(language,"Shared tournament storage is connected. Saved changes appear for all visitors.")
          : tr(language,"Shared storage is not configured yet. Finish the Supabase setup before entering real tournament data.")}
      </div>
      <div className="team-count"><strong>{teams.length} / 8</strong><span>{tr(language,"COMPANIES ENTERED")} · {teams.length * 2} {tr(language,"FIGHTERS")}</span></div>
      <div className="admin-team-list">{teams.map((team, index) => <div className="admin-team" key={team.id}>
        <div className="admin-team-title"><b>{tr(language,"Company")} {index + 1}</b>{!hasDraw && remoteReady && <button className="icon-button danger" onClick={() => onRemove(team.id)} aria-label={tr(language,"Remove company")}><Trash2 size={15}/></button>}</div>
        <label className="company-name-label">{tr(language,"Company name")}<input disabled={hasDraw || !remoteReady} value={team.name} onChange={event => onUpdate(team.id,{name:event.target.value})} placeholder={tr(language,"Name of house or company")}/></label>
        <div className="fighter-edit-grid">{team.players.map((player, fighterIndex) => <section className="fighter-edit" key={fighterIndex}>
          <div className="fighter-edit-title"><span>{tr(language,"FIGHTER")} {fighterIndex + 1}</span><small>{tr(language,"RANDOM PAIRING")}</small></div>
          <div className="fighter-portrait-stage">
            {player.crest
              ? <img className="fighter-portrait-image" src={player.crest} alt={player.name ? player.name + " · " + tr(language,"coat of arms") : tr(language,"Fighter coat of arms")}/>
              : <div className="fighter-portrait-empty"><Shield size={34} strokeWidth={1}/><span>{tr(language,"NO ARMS UPLOADED")}</span></div>}
          </div>
          <label className="fighter-name-field"><span>{tr(language,"FIGHTER'S NAME")}</span><input disabled={hasDraw || !remoteReady} value={player.name} onChange={event => onUpdatePlayer(team.id,fighterIndex,{name:event.target.value})} placeholder={tr(language,fighterIndex === 0 ? "First fighter's name" : "Second fighter's name")}/></label>
          <label className="fighter-name-field house-name-field"><span>{tr(language,"FIGHTER’S HOUSE")}</span><input disabled={hasDraw || !remoteReady} value={player.house || ""} onChange={event => onUpdatePlayer(team.id,fighterIndex,{house:event.target.value})} placeholder={tr(language,"Name of House")}/></label>
          <label className={"fighter-upload-button" + (player.crest ? " has-image" : "") + (hasDraw || !remoteReady ? " is-disabled" : "")}>
            <Upload size={14}/><span>{tr(language,player.crest ? "Change coat of arms" : "Choose coat of arms")}</span>
            <input disabled={hasDraw || !remoteReady} type="file" accept="image/png,image/jpeg,image/webp" onChange={event => onUpload(team.id,fighterIndex,event.target.files?.[0])}/>
          </label>
        </section>)}</div>
      </div>)}</div>
      {!hasDraw && remoteReady && teams.length < 8 && <button className="add-team" onClick={onAdd}><Plus size={16}/> {tr(language,"Add a company")}</button>}
      {teams.length > 0 && teams.length < 8 && <p className="bye-admin-note">{tr(language,teams.length === 1 ? "Only one company is entered. It will be crowned champion by default." : "Unfilled places are awarded as byes. A bye is an automatic advancement, not a duel victory or a defeat.")}</p>}
      <div className="drawer-actions">
        <button className="primary-button full" disabled={teams.length < 1 || !remoteReady} onClick={onDraw}><Shuffle size={16}/> {tr(language,hasDraw ? "Redraw teams & fighter pairings" : "Draw teams & fighter pairings")}</button>
        {hasDraw && remoteReady && <button className="secondary-button full" onClick={onReset}>{tr(language,"Clear draw, retain registrations")}</button>}
        <button className="text-danger" disabled={!remoteReady} onClick={onResetAll}>{tr(language,"Clear all tournament entries")}</button>
      </div>
      {hasDraw && <section className="result-entry">
        <div className="bracket-title"><span>✦</span><div><b>{tr(language,"RECORD INDIVIDUAL DUELS")}</b><small>{tr(language,"Record both fighter bouts. If the result is 1–1, the two bout winners meet in a deciding duel.")}</small></div></div>
        {SECTIONS.map(section => section.matches.map(matchId => {
          if (matchId === "GF2-0" && !getMatchPair(state, matchId).every(Boolean)) return null;
          const pair = getMatchPair(state, matchId);
          const entrants = pair.filter(Boolean);
          const byeWinner = entrants.length === 1 ? getMatchWinner(state, matchId) : null;
          const emptyResolved = entrants.length === 0 && isMatchResolved(state, matchId);
          return <div className="result-row" key={matchId}>
            <strong>{tr(language,MATCH_LABELS[matchId])}</strong>
            {pair.every(Boolean)
              ? <BoutResultEditor language={language} state={state} matchId={matchId} pair={pair} record={state.bouts?.[matchId] || {}} teamById={teamById} onRecord={onRecordBout}/>
              : byeWinner
                ? <small className="bye-result-note">{tr(language,"BYE")} · {teamById(byeWinner)?.name} · {tr(language,"ADVANCES BY DEFAULT")}</small>
                : emptyResolved
                  ? <small>{tr(language,"NO COMPANY ENTERED")}</small>
                  : <small>{tr(language,"Awaiting preceding match results")}</small>}
          </div>;
        }))}
      </section>}
      <p className="local-warning">{tr(language,"Only your Steward session can write to the tournament. Everyone else can view the same bracket and results; updates are delivered live while the page is open.")}</p>
    </aside>
  </div>;
}

export default App;
