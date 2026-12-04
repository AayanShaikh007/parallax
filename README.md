<p align="center">
  <img src="docs/images/parallax-logo.png" width="120" alt="Parallax mark with two offset viewfinders">
</p>

<h1 align="center">Parallax</h1>

<p align="center"><strong>A visual copilot for the window you’re working in.</strong></p>

<p align="center">
  Ask about a game, an editor, or a Windows app using text, push-to-talk, a wake word, or a voice call.
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#interface">Interface</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#verification">Verification</a>
</p>

## Interface

![Parallax workspace preview with a flight-practice view, floating companion, and contextual conversation](docs/images/workspace-preview.jpg)

**Workspace.** Review a selected window and ask questions beside it. The floating companion provides voice and screen controls.

<details>
<summary>First-run tour preview</summary>

![Parallax’s first-run tour preview with the welcome panel and the companion in standby](docs/images/onboarding-preview.jpg)

The three-step tour introduces chat, window sharing, and voice. Reopen it with the **?** button in the title bar.

</details>

The images are UI previews reconstructed from the current layout and sample flight artwork. The example coaching exchange is simulated.

## Quick start

1. Install **Node.js 22 or newer** and clone this repository.
2. Double-click **Launch.cmd** in File Explorer and leave its terminal open. If the app window doesn’t appear, open [localhost](http://127.0.0.1:4178) in Edge or Chrome. You can also start the server yourself with `node server.mjs`.
3. Set up the Foundry variables below, restart the launcher, and select **Settings → Test connection**. The check sends a short text prompt.
4. Type a question. Select **Share window** when you want the next question to include screen context.

Open **index.html** directly for the offline simulation. It includes the sample sessions, visual guidance, and scripted coaching.

## Voice controls

| Mode | How to use it |
| --- | --- |
| **Push to talk** | Hold the mic button or **F9** while Parallax is focused. Release it to ask one question. |
| **Wake word** | Enable **“Hey Parallax”** and say the phrase. Parallax handles one question and returns to standby. |
| **Call mode** | Select **Start call** for hands-free conversation. Parallax listens again after it finishes speaking. |

**Settings → Check support** checks for on-device English recognition. Wake-word mode uses local recognition. Push-to-talk and call mode can use local speech or a configured Azure transcription deployment. Replies use an installed local English voice.

When you share a window, Parallax sends one JPEG for each submitted question. **Stop activity** ends voice or cancels the active request. **Stop sharing** releases the selected window.

## Configuration

Set these environment variables before launching the app.

| Variable | Value |
| --- | --- |
| `AZURE_OPENAI_ENDPOINT` | Azure OpenAI endpoint from your Foundry project |
| `AZURE_OPENAI_DEPLOYMENT` | Chat and vision deployment name, such as `gpt-4o` |
| `AZURE_OPENAI_API_KEY` | Existing Azure resource key |
| `AZURE_OPENAI_AD_TOKEN` | Optional Microsoft Entra token in place of a key |
| `AZURE_OPENAI_TRANSCRIPTION_DEPLOYMENT` | Optional transcription deployment, such as a deployment of `gpt-4o-mini-transcribe` |
| `BRAVE_SEARCH_API_KEY` | Optional Brave Search key for web research |

The local Node server holds the credentials and makes the Foundry requests. Keep secrets out of the browser, URLs, and Git.

In Gaming mode, choose **Hint**, **Next step**, or **Full solution** before asking. With a Brave Search key configured, turn on **Web research** to see numbered links alongside the answer. Brave receives only your question text. The Azure reply can use the returned search snippets and the frame you chose to share. Research starts off in every new session.

To locate a control, share the window, type its name or a question about it, and click **Point to it**. The green halo marks the estimated location on the captured frame in Parallax. It clears when you ask another question or stop sharing. The app does not move the mouse. Spoiler preferences are saved in the browser, and conversation history stays in memory until you reset or close the app.

Open **Windows tools** for graphics, display, Game Mode, sound, volume mixer, or controller diagnostics. Parallax can also suggest one of these tools in a reply. Review the exact action and select **Open tool** to send the launch request to Windows. The tool opens for you to make any changes.

## Verification

Run `node --test` from this folder for offline regression tests. They use mocked Foundry replies and require no credentials.

A live Windows smoke test is pending. The keyboard shortcut and overlay currently operate inside Parallax’s window. Global shortcuts, an always-on-top game overlay, and proactive coaching are prototype features.
