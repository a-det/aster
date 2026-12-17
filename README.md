# Business as Usual

A first-person cybersecurity game about everyday decisions at Aster & Co. Pick an employee badge at reception to play one of three independent stories. Each story takes place in a simulated office and keeps its own progress in your browser.

| Story | Your task |
| --- | --- |
| Rewind | Retrace Alex Morgan’s morning and find out how a confidential discount reached a client. |
| After Hours | Help Sarah Mitchell prepare employee badges as unexpected sign-in requests interrupt her shift. |
| The Redactor | Help Daniel Brooks remove private information from paper records while preserving the evidence an auditor needs. |

## Play offline

Use Node.js 24 and npm. The game has no dependencies to install.

```sh
npm run build
```

Open `dist/index.html` in a desktop browser. The build includes the game, artwork and animations in one file. For the best experience, use a window near 16:9.

All messages, calls, documents and sign-ins are simulated locally. The game never asks for real credentials. Progress stays in the browser when local storage is available.

## Development

Run the checks from the repository root. The tests inspect the offline build, so build it before running them.

```sh
npm run check
npm run build
npm test
```

For local development with Python 3, run `npm run dev` and open [localhost:5173](http://localhost:5173).

## Artwork and credits

The navigation icons come from [Microsoft Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons). Their [MIT license](src/icons/LICENSE.txt) is included.

App icons use App Store artwork for Microsoft Teams, Word, Excel, Outlook, Microsoft Authenticator, Messages, Contacts and Phone. Product names and artwork belong to their respective owners.
