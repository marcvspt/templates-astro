export default {
  title: 'Rechtliche Informationen',
  summary: 'Nutzung, Datenschutz und Gerätezugriff.',
  draft: 'Nicht freigegebener Entwurf',
  date: 'Letzte redaktionelle Prüfung',
  operator: 'Betreiber',
  controller: 'Verantwortlicher',
  reserved: 'Alle Rechte vorbehalten',
  scroll: 'Astro kann Scrollpositionen im Verlauf und für die Dauer der Tab-Sitzung in sessionStorage speichern, um sie bei der Rückkehr wiederherzustellen.',
  theme: 'Das Design folgt dem System ohne Speicherung.',
  limit: 'Bei dynamischen Seiten zählt jede Instanz Anfragen pro IP im Speicher und lehnt überzählige vorübergehend ab (HTTP 429). Zeitfenster in Sekunden',
  terms: {
    title: 'Allgemeine Geschäftsbedingungen',
    parts: [
      ['Zweck und Geltungsbereich', 'Öffentlicher Abruf dieser Webseiten.'],
      ['Nutzungsbedingungen', 'Achten Sie auf Rechte Dritter und stören Sie den Dienst nicht.'],
      ['Inhalte und geistiges Eigentum', 'Eine mögliche Codelizenz regelt weder den Zugang zum Dienst noch gewährt sie allein Rechte an Inhalten oder Marken.'],
      ['Verfügbarkeit und Haftung', 'Unterbrechungen sind möglich. Zwingende gesetzliche Rechte bleiben bestehen.'],
      ['Änderungen und Kontakt', 'Beachten Sie das Prüfdatum und wenden Sie sich an den oben genannten Betreiber.'],
    ],
  },
  privacy: {
    title: 'Datenschutzhinweise',
    parts: [
      ['Verantwortlicher und Kontakt', 'Wenden Sie sich zur Ausübung Ihrer Rechte an den oben genannten Verantwortlichen.'],
      ['Daten, Zwecke und Rechtsgrundlagen', 'Ihr Browser sendet IP und Pfad an den Server zur Auslieferung der Seite. Ohne Anfrage ist keine Anzeige möglich.'],
      ['Empfänger und Übermittlungen', 'Der Hoster erhält die Anfrage. Externe Dienste erhalten beim Aufrufen ihrer Links eigene Anfragen.'],
      ['Speicherdauer', 'Die Übertragung dauert bis zur Antwort. Serverprotokolle sind gesondert zu prüfen.'],
      ['Rechte und Beschwerden', 'Nennen Sie Anliegen und Angaben zum Auffinden Ihrer Daten. Die DSGVO gewährt Auskunft, Berichtigung, Löschung, Einschränkung und gegebenenfalls Widerspruch, Übertragbarkeit und Widerruf einer Einwilligung für die Zukunft. Antwort binnen eines Monats, um zwei Monate verlängerbar mit Begründung im ersten Monat. Beschwerden sind bei der Behörde am Wohnort, Arbeitsort oder Ort des Verstoßes in der EU möglich.'],
      ['Automatisierte Entscheidungen', 'Die Anwendung erstellt keine Profile und trifft keine automatisierten Entscheidungen mit rechtlicher oder ähnlich erheblicher Wirkung.'],
    ],
  },
  cookies: {
    title: 'Cookies und lokale Speicherung',
    parts: [
      ['Was wir verwenden', 'Der Abruf erfordert keine Speicherung von Einstellungen.'],
      ['Verzeichnis', 'Im geprüften Code fanden sich keine HTTP-Cookies und keine Nutzung von localStorage. Die Infrastruktur erfordert eine eigene Prüfung.'],
      ['Einstellungen verwalten', 'Sie können Websitedaten im Browser sperren oder löschen. Serverprotokolle bleiben davon unberührt.'],
    ],
  },
} as const;
