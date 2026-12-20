# Business as Usual

[Play online](https://a-det.github.io/business-as-usual/) · [Download for offline play](https://github.com/a-det/business-as-usual/releases/latest/download/index.html)

A first-person cybersecurity game set at Aster & Co. Three employees face decisions about confidential information, unexpected sign-in requests and document redaction.

| Story | Your task |
| --- | --- |
| The Information Leak | Retrace Sarah Mitchell’s morning and find out how a confidential discount reached a client. |
| After Hours | Help Alex Morgan check the HR calendar as unexpected sign-in requests interrupt his shift. |
| The Redactor | Help Daniel Brooks remove private information from paper records while preserving the evidence an auditor needs. |

Use a desktop browser. For offline play, open the downloaded `index.html`. All interactions are simulated. Click anywhere to approach the counter and choose a badge. Leaving a story or reloading the page ends the current attempt. Your browser saves earned COMPLETED stamps locally if storage is allowed.

## Development

Use Node.js 24. No dependencies are required. The build produces a standalone `dist/index.html`.

```sh
npm run check
npm run build
npm test
```

For local development with Python 3, run `npm run dev` and open [localhost:5173](http://localhost:5173).

## Artwork and credits

The navigation icons come from [Microsoft Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons). Their [MIT license](src/icons/LICENSE.txt) is included.

App icons use App Store artwork for Microsoft Teams, Word, Excel, Outlook, Microsoft Authenticator, Messages, Contacts and Phone. Product names and artwork belong to their respective owners.
