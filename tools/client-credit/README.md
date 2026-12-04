# «Κατασκευή: Istoselidakias» στο footer κάθε site πελάτη

Βάζουμε αυτή τη μικρή γραμμή στο κάτω μέρος κάθε site που παραδίδουμε, πάντα με τη συγκατάθεση του πελάτη. Κάθε τέτοιο link βοηθά τη Google να εμπιστευτεί το istoselidakias.gr: είναι από τα πιο σημαντικά πράγματα για το SEO μας.

```html
<p class="credit">Κατασκευή ιστοσελίδας: <a href="https://istoselidakias.gr/?utm_source=client-site&amp;utm_medium=referral">Istoselidakias</a></p>
```

```css
.credit { font-size: .82rem; opacity: .7; }
.credit a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
```

- Το κείμενο του link είναι το όνομα (Istoselidakias), όχι λέξεις-κλειδιά: είναι πιο φυσικό και ασφαλές.
- Όχι `rel="nofollow"`: θέλουμε να μετράει.
- Σε e-shop ή σε site ιατρείου, αν ο πελάτης δεν το θέλει, το αφαιρούμε χωρίς συζήτηση.
