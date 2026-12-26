// Zahradní akademie: lekce po lekci. Pořadí = cesta v akademii (js/academy.js), obrázky kreslí js/garden-art.js.
// need = kterou lekci dokončit dřív, fact = zajímavost, home = nápad, co zkusit doopravdy, opens = co se po ní otevře v zahradě.
export const STEPS = [
  { id: 'zive', name: 'Živé a neživé', lesson: 1, opens: 'zahon', home: 'Najdi doma tři věci, které rostou.', fact: 'Jedna borovice v Kalifornii roste skoro pět tisíc let. Je to jeden z nejstarších stromů na světě.' },
  { id: 'rust', name: 'Od semínka k rostlině', lesson: 1, need: 'zive', opens: 'seminka', home: 'Zabal fazoli do mokré vaty a každý den se na ni podívej.', fact: 'Semínko jedné palmy čekalo dva tisíce let. Potom ho vědci zasadili a vyklíčilo.' },
  { id: 'casti', name: 'Části rostliny', lesson: 1, need: 'rust', opens: 'popisky', home: 'Zeptej se u oběda, kterou část rostliny právě jíš.', fact: 'Když jíš mrkev, jíš kořen. A květák, to jsou poupata, která ještě nerozkvetla.' },
  { id: 'potreby', name: 'Co rostlina potřebuje', lesson: 1, need: 'casti', opens: 'sklenik', home: 'Najdi doma rostlinu a zjisti prstem, jestli má suchou hlínu.', fact: 'Mladá slunečnice se přes den otáčí za sluncem. Ráno se dívá na východ a večer na západ.' },
  { id: 'pomocnici', name: 'Pomocníci v zahradě', lesson: 1, need: 'rust', opens: 'hmyz', home: 'Až budeš venku, najdi pod listím nebo pod kamenem nějakého pomocníka. Potom ho zase přikryj.', fact: 'Na jednu lžičku medu musí včely navštívit tisíce květů.' },
  { id: 'telo', name: 'Moje tělo', lesson: 1, need: 'zive', opens: 'strasak', home: 'Najdi si na krku nebo na zápěstí místo, kde ti tepe srdce.', fact: 'Dospělý člověk má v těle víc než dvě stě kostí. Ta nejmenší je schovaná v uchu.' },
  { id: 'smysly', name: 'Pět smyslů', lesson: 1, need: 'telo', opens: 'bylinky', home: 'Zavři oči a poznej jídlo jen podle vůně.', fact: 'Motýl ochutnává nohama. Stačí mu stoupnout si na list a hned ví, jak chutná.' },
  { id: 'den', name: 'Co potřebuje moje tělo', lesson: 1, need: 'telo', opens: 'houpacka', home: 'Zkus dneska poznat, kdy má tvoje tělo žízeň.', fact: 'Ve spánku tělo roste a mozek si ukládá, co ses přes den naučila.' },
  { id: 'pocity', name: 'Jak se cítím', lesson: 1, need: 'telo', opens: 'strom', home: 'Zeptej se doma někoho, z čeho měl dneska radost.', fact: 'Sloni umějí utěšit kamaráda. Pohladí ho chobotem a zůstanou u něj.' },
  { id: 'pomoc', name: 'Co mi pomůže', lesson: 1, need: 'pocity', opens: 'kytice', home: 'Vymyslete doma společně, co komu pomáhá, když je mu smutno.', fact: 'Mořské vydry se při spaní drží za tlapky, aby jim kamarád neuplaval.' },
];
