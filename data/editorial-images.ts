// Originalfotografien aus der vom Betreiber bereitgestellten Fotoshow.
// Textobjekte der Folien sind nicht Bestandteil dieser Bilddateien.
export const editorialImages = {
  friends: {
    src: "/images/editorial/braut-freundinnen-anstoessen.webp",
    alt: "Braut und Freundinnen stoßen im Garten miteinander an",
    width: 1920,
    height: 1280,
  },
  groom: {
    src: "/images/editorial/getting-ready-braeutigam.webp",
    alt: "Beim Getting Ready wird die Fliege des Bräutigams gebunden",
    width: 1920,
    height: 1280,
  },
  ready: {
    src: "/images/editorial/getting-ready-braut-styling.webp",
    alt: "Braut beim Haarstyling in einem hellen Raum auf dem Landgut",
    width: 1067,
    height: 1600,
  },
  window: {
    src: "/images/editorial/braut-am-fenster.webp",
    alt: "Braut im Hochzeitskleid am Fenster",
    width: 1067,
    height: 1600,
  },
  firstLook: {
    src: "/images/editorial/first-look-im-garten.webp",
    alt: "Brautpaar umarmt sich beim First Look im Garten",
    width: 1920,
    height: 1280,
  },
  walk: {
    src: "/images/editorial/brautpaar-spaziergang-garten.webp",
    alt: "Brautpaar spaziert gemeinsam durch den Garten",
    width: 1920,
    height: 1280,
  },
  dock: {
    src: "/images/editorial/brautpaar-steg-weide.webp",
    alt: "Brautpaar auf dem Holzsteg unter einer Weide am Wasser",
    width: 1920,
    height: 1280,
  },
  receptionSpace: {
    src: "/images/editorial/empfang-terrasse.webp",
    alt: "Vorbereiteter Empfangsbereich mit Sitzplätzen auf der Terrasse",
    width: 1920,
    height: 1280,
  },
  drinks: {
    src: "/images/editorial/sektempfang-glaeser.webp",
    alt: "Gefüllte Sektgläser für den Hochzeitsempfang",
    width: 1920,
    height: 1280,
  },
  ceremony: {
    src: "/images/editorial/freie-trauung-seeterrasse.webp",
    alt: "Brautpaar und Gäste bei der freien Trauung auf der Seeterrasse",
    width: 1920,
    height: 1280,
  },
  vows: {
    src: "/images/editorial/brautpaar-trauung-blumenbogen.webp",
    alt: "Brautpaar steht während der Trauung unter dem Blumenbogen",
    width: 1067,
    height: 1600,
  },
  kiss: {
    src: "/images/editorial/kuss-nach-dem-jawort.webp",
    alt: "Brautpaar küsst sich unter dem Blumenbogen",
    width: 1067,
    height: 1600,
  },
  justMarried: {
    src: "/images/editorial/brautpaar-nach-trauung.webp",
    alt: "Das Brautpaar verlässt lachend die Seeterrasse nach der Trauung",
    width: 1920,
    height: 1280,
  },
  toast: {
    src: "/images/editorial/braut-gaeste-sektempfang.webp",
    alt: "Braut und Hochzeitsgäste stoßen beim Empfang im Grünen an",
    width: 1920,
    height: 1280,
  },
  terrace: {
    src: "/images/editorial/ueberdachte-seeterrasse.webp",
    alt: "Überdachter Sitzbereich auf der Seeterrasse",
    width: 1920,
    height: 1280,
  },
  pavilion: {
    src: "/images/editorial/pavillon-im-garten.webp",
    alt: "Blick durch den Garten auf den Pavillon am Landgut",
    width: 1920,
    height: 1280,
  },
  dinner: {
    src: "/images/editorial/landhaus-hochzeitsdinner.webp",
    alt: "Festlich gedeckte Tische unter Holzbalken und Korbleuchten im Landhaus",
    width: 1920,
    height: 1280,
  },
  table: {
    src: "/images/editorial/hochzeitstafel-landhaus.webp",
    alt: "Lange Hochzeitstafel mit hellen Blumen und Kerzen im Landhaus",
    width: 1920,
    height: 1280,
  },
  catering: {
    src: "/images/editorial/buffet-landhaus.webp",
    alt: "Vorbereitete Buffetstation für das Hochzeitsessen",
    width: 1920,
    height: 1280,
  },
  guests: {
    src: "/images/editorial/gaeste-beim-hochzeitsdinner.webp",
    alt: "Hochzeitsgäste lachen gemeinsam beim Dinner im Landhaus",
    width: 1920,
    height: 1280,
  },
  gardenGame: {
    src: "/images/editorial/gartenspiel-hochzeit.webp",
    alt: "Hochzeitsgäste spielen im Garten mit großen Holzklötzen",
    width: 1920,
    height: 1280,
  },
  sunset: {
    src: "/images/editorial/brautpaar-abendlicht.webp",
    alt: "Brautpaar küsst sich im warmen Abendlicht unter einem Baum",
    width: 1067,
    height: 1600,
  },
  dance: {
    src: "/images/editorial/hochzeitstanz-landhaus.webp",
    alt: "Brautpaar beim ersten Tanz im Landhaus, umgeben von seinen Gästen",
    width: 1920,
    height: 1280,
  },
} as const;

export type EditorialImageKey = keyof typeof editorialImages;

export type ArticlePhotoStory = {
  cover: EditorialImageKey;
  caption: string;
  sections: {
    beforeHeading: string;
    image: EditorialImageKey;
    caption: string;
  }[];
};

// Fotos werden nach Inhalt zugeordnet, nicht nach ihrer Reihenfolge im Archiv.
export const articlePhotoStories: Record<string, ArticlePhotoStory> = {
  "freie-trauung-am-see": {
    cover: "ceremony",
    caption: "Ein Ja-Wort auf der Seeterrasse des Landguts.",
    sections: [
      {
        beforeHeading: "Sitzplätze, Schatten und Komfort",
        image: "vows",
        caption:
          "Der Trauplatz ist mehr als eine Kulisse: Auch Sicht, Wege und Sitzplätze gehören zur Planung.",
      },
      {
        beforeHeading: "Der Übergang zum Empfang",
        image: "drinks",
        caption:
          "Nach der Trauung geht der Tag beim gemeinsamen Anstoßen weiter.",
      },
    ],
  },
  "getting-ready-vor-ort": {
    cover: "ready",
    caption: "Ein ruhiger Moment beim Getting Ready auf dem Landgut.",
    sections: [
      {
        beforeHeading: "Tageslicht, Platz und Atmosphäre zählen",
        image: "groom",
        caption:
          "Auch die kleinen Vorbereitungen brauchen Zeit und einen passenden Raum.",
      },
      {
        beforeHeading: "First Look und Fotos werden natürlicher",
        image: "firstLook",
        caption:
          "Ein erster gemeinsamer Moment im Garten, bevor die Feier beginnt.",
      },
    ],
  },
  "plan-b-regen-gartenhochzeit": {
    cover: "terrace",
    caption:
      "Die überdachte Seeterrasse an einem sonnigen Hochzeitstag. Welche Wettervariante zu eurer Feier passt, klären wir vor Ort.",
    sections: [
      {
        beforeHeading: "Geschützte Außenbereiche machen den Unterschied",
        image: "pavilion",
        caption:
          "Geschützte Plätze und ihre Wege gemeinsam anschauen – statt nur über einen Plan B zu sprechen.",
      },
      {
        beforeHeading: "Was beim Landgut Seebühne wichtig ist",
        image: "dinner",
        caption:
          "Das Landhaus gehört zum Tagesablauf dazu. Die konkrete Nutzung besprechen wir passend zu eurer Gästezahl.",
      },
    ],
  },
  "hochzeitslocation-besichtigen-fragen": {
    cover: "receptionSpace",
    caption:
      "Bei der Besichtigung lohnt sich der Blick auf die Orte zwischen den großen Programmpunkten.",
    sections: [
      {
        beforeHeading:
          "2. Wo können Trauung, Empfang, Dinner und Party stattfinden?",
        image: "table",
        caption:
          "Den Raum nicht nur leer betrachten, sondern auch als gedeckte Hochzeitstafel.",
      },
      {
        beforeHeading: "13. Gibt es Möglichkeiten für Getting Ready?",
        image: "window",
        caption:
          "Tageslicht und Rückzugsorte gehören mit auf eure Fragenliste.",
      },
    ],
  },
  "hochzeitslocation-aus-gaestesicht": {
    cover: "guests",
    caption:
      "Zusammensitzen, reden, lachen: Gäste erinnern sich an das Gefühl des Tages.",
    sections: [
      {
        beforeHeading: "Trauung und Empfang brauchen Komfort",
        image: "toast",
        caption:
          "Ein entspannter Empfang gibt euren Gästen Raum fürs Zusammensein.",
      },
      {
        beforeHeading: "Kinder, ältere Gäste und verschiedene Bedürfnisse",
        image: "gardenGame",
        caption:
          "Auch die Zeit zwischen Trauung und Dinner darf sich leicht anfühlen.",
      },
    ],
  },
  "gastgeber-sein-am-hochzeitstag": {
    cover: "toast",
    caption:
      "Als Gastgeber selbst mittendrin sein – und den Empfang mit euren Gästen genießen.",
    sections: [
      {
        beforeHeading: "Der Empfang braucht eigenen Raum",
        image: "drinks",
        caption: "Zeit zum Anstoßen braucht Platz im Ablauf.",
      },
      {
        beforeHeading: "Fotos dürfen den Tag nicht bestimmen",
        image: "walk",
        caption:
          "Ein kurzer Spaziergang als Paar, ohne die ganze Feier aus dem Blick zu verlieren.",
      },
    ],
  },
  "eine-hochzeit-pro-tag-exklusivitaet": {
    cover: "dock",
    caption: "Ein Moment nur für euch auf dem Steg am Wasser.",
    sections: [
      {
        beforeHeading: "Gäste merken mehr, als man vorher denkt",
        image: "friends",
        caption:
          "Die eigenen Menschen um sich haben und sich auf dem Gelände zuhause fühlen.",
      },
      {
        beforeHeading: "Warum Fotos und Atmosphäre davon leben",
        image: "kiss",
        caption: "Euer Ja-Wort steht im Mittelpunkt dieses Tages.",
      },
    ],
  },
  "hochzeitslocation-vergleichen-ohne-nur-auf-preise-zu-schauen": {
    cover: "dinner",
    caption:
      "Zum Vergleich gehört der ganze Rahmen: Räume, Ablauf, Betreuung und Leistungen.",
    sections: [
      {
        beforeHeading: "Fragen, die ihr beim Vergleich stellen solltet",
        image: "catering",
        caption:
          "Catering und Leistungsumfang konkret besprechen – und Angebote auf derselben Grundlage vergleichen.",
      },
      {
        beforeHeading: "Fazit",
        image: "justMarried",
        caption: "Am Ende soll der Rahmen zu eurem gemeinsamen Tag passen.",
      },
    ],
  },
};

export const pagePhotoStories: Record<
  string,
  { image: EditorialImageKey; caption: string }[]
> = {
  location: [
    { image: "receptionSpace", caption: "Ankommen auf der Terrasse." },
    { image: "dinner", caption: "Zusammenkommen im Landhaus." },
    { image: "dance", caption: "Platz für euren ersten Tanz." },
  ],
  trauung: [
    { image: "vows", caption: "Ein Moment, der nur euch gehört." },
    { image: "kiss", caption: "Ein Ja-Wort am See." },
    { image: "justMarried", caption: "Und ein gemeinsamer Weg in die Feier." },
  ],
  "getting-ready": [
    { image: "groom", caption: "Die letzten Handgriffe." },
    { image: "window", caption: "Ein Augenblick zum Durchatmen." },
    { image: "friends", caption: "Vorfreude mit euren Lieblingsmenschen." },
  ],
  "uber-uns": [
    { image: "toast", caption: "Dafür sind wir Gastgeber: gemeinsam feiern." },
    { image: "guests", caption: "Für das Lachen an langen Tafeln." },
    { image: "dance", caption: "Für Erinnerungen, die bleiben." },
  ],
};
