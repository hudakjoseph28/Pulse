# messageDemo — iMessage Opening Scene

UConn-themed group chat cold open: **Huskies Game Night** → Noah can't go → Eli sends Pulse → Noah taps the link.

See **[DEMO_SPEC.md](./DEMO_SPEC.md)** for full script.

## Run

```bash
cd ~/Downloads/Pulse
npm run ios:message-demo
```

## Import

```tsx
import { MessageDemoScreen } from '../messageDemo';

<MessageDemoScreen onOpenPulseWebsite={() => { /* next step */ }} />
```
