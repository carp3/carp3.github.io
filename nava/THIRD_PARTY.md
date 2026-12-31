# Nava attribution and distribution review

The MIT [license](LICENSE) covers original Nava source and documentation. Third-party components and model data retain their own terms. Keep this notice and the applicable licenses with redistributed assets.

**Powered by tiny-ava (Mehdi Allahyari / OncillaAI)** — [Tiny Ava model card](https://huggingface.co/mehdi-hf/tiny-ava).

- **Nano, Lite and Standard** contain a Persian pronunciation frontend and separately trained students distilled from the Mana voice of Tiny Ava v2. Local changes include the embedded frontend, temporal network, quantization and 24 kHz streaming decoder. The frontend was developed with [KaamelDict](https://huggingface.co/datasets/MahtaFetrat/KaamelDict) and alignments from [ManaTTS](https://huggingface.co/datasets/MahtaFetrat/Mana-TTS). No raw corpus or full dictionary CSV is included.
- **Mini** uses the [Tiny Ava v2 weights](https://huggingface.co/mehdi-hf/tiny-ava/tree/3640815e1b1b428421b48f4a4b760e678f27dd39) converted locally to per-channel INT8 ONNX and compressed with XZ. The upstream model card identifies the weights as [CC BY 4.0](licenses/CC-BY-4.0.txt). The upstream [code repository](https://github.com/mallahyari/tiny-ava) identifies its code as Apache 2.0. Its [license file](licenses/Tiny-Ava.txt) is included. Upstream credits the tiny-voca architecture to Muhammed Nazeem and the Persian recordings to ManaTTS.
- **Shared pronunciation** uses the [Persian G2P encoder and decoder distributed with Tiny Ava](https://github.com/mallahyari/tiny-ava/tree/main/demo/assets/g2p). Keep the Tiny Ava attribution with these files.
- **Max** uses the unmodified [Mana Persian Piper checkpoint and configuration](https://huggingface.co/MahtaFetrat/Mana-Persian-Piper/tree/ad9dd8518bedf517bd7cbc9f63b8e5c844bf5bc0). The model card lists MIT and credits Mahta Fetrat, Donya Navabi, Zahra Dehghanian, Morteza Abolghasemi and Hamid R. Rabiee. It identifies SadeghK's Amir model as the base checkpoint. The [Piper runtime](https://github.com/OHF-Voice/piper1-gpl) is a separate optional Python dependency. Review Piper and eSpeak NG licensing before bundling those runtimes.
- **ManaTTS** is marked [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The dataset authors prohibit misuse including impersonation, identity theft and fraud. Respect the speaker's privacy.

## Before publishing the model files

KaamelDict's dataset card states GPL without identifying a version. Verify which license and source obligations apply to the derived pronunciation assets in the three compact models before redistributing them. Confirm notice requirements for the Max checkpoint and its base, and the specific G2P model terms. Do not label all model files MIT. This repository is a release candidate pending those checks.
