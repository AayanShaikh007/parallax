# Parallax

Parallax is a Windows visual copilot for games, coding, and general desktop assistance. The live build uses a local Node.js server, Azure OpenAI for answers, and an Edge app window.

## Start the app

Use Node.js 22 or newer. Double-click **Launch.cmd** from File Explorer and leave its terminal open. If Edge does not appear, open **http://127.0.0.1:4178** in Edge or Chrome. Run **node server.mjs** from this folder if you prefer to launch the browser yourself.

Configure these environment variables before opening the launcher:

| Variable | Value |
| --- | --- |
| AZURE_OPENAI_ENDPOINT | Azure OpenAI endpoint from the Foundry project's home page |
| AZURE_OPENAI_DEPLOYMENT | Model deployment name, such as gpt-4o |
| AZURE_OPENAI_API_KEY | Existing resource key |
| AZURE_OPENAI_AD_TOKEN | Optional Microsoft Entra access token alternative to the key |
| AZURE_OPENAI_TRANSCRIPTION_DEPLOYMENT | Optional Azure transcription deployment name, such as a deployment of gpt-4o-mini-transcribe |

The key and token are read by the local server. Keep them out of the URL, browser UI, and Git. Stop and restart the server after changing configuration.

## Try the live workflow

The first launch opens a three-step tour. Skip it or finish it to enter the workspace. Use the question-mark button in the title bar to reopen it later.

Start in **Settings** and click **Test connection** to send a short text-only prompt to Foundry. **Check support** reports whether on-device English recognition is available without starting the microphone. The title bar shows **Stop activity** and **Stop sharing** whenever those controls apply, including while Settings or History is open.

1. Type a question and send it. Check for a real answer in the conversation pane.
2. Choose **Share window** and select a game or editor. Ask a question about that screen. The browser keeps the selected window shared locally until you stop sharing. Parallax sends the latest JPEG only when you submit a question.
3. Choose **Enable local speech** if your browser supports on-device English recognition. Hold the purple mic or **F9** while the app is focused to talk.
4. Choose **Enable “Hey Parallax”** to listen locally for the phrase. Say the phrase followed by a question, or pause and ask when the state changes to Listening.
5. Choose **Start call** for hands-free turns and **End call** to stop. Parallax uses an installed local English voice to read replies. Call mode waits for the current reply to finish before listening again.

Wake-word detection uses on-device browser recognition and requires browser support plus the English language pack. Push-to-talk and call mode can also use a configured Azure transcription deployment. In that mode, only completed speech turns are sent to Azure. The standard GPT-4o chat deployment serves text and image questions and is configured separately from transcription.

The overlay and keyboard shortcut operate in the app window. Global shortcuts, always-on-top game overlays, live walkthrough search, and proactive coaching remain prototype features. Open **index.html** directly for the original offline simulation with mock coaching and visual guidance.

## Offline checks

Run `node --test` from this folder to verify the local request handler using mocked Foundry responses. These tests use no credentials or network access.
