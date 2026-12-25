# Résumé and CV files

Put PDF, DOC, or DOCX files into these folders:

- `resume/` — résumé files (for example `Kartikey-Resume.pdf`)
- `cv/` — CV files (for example `Kartikey-CV.pdf`)

The website discovers filenames automatically. No source-code edits are needed. Links appear near the hero and in the contact/footer area. With multiple files in one folder, the first filename in natural alphabetical order is the primary link; additional files appear under the `+N` menu. Use `01-` prefixes if you want to set the order.

While `pnpm dev` is running, adding/removing files reloads the page automatically. If your operating system does not report the file change, restart the dev server.

For a production website, add the files to the source project and rebuild/redeploy it. A static deployed site cannot read new files from your laptop or accept browser uploads without a backend. Original document bytes are copied unchanged. Do not put private documents or sensitive metadata into a public website folder.

No résumé or CV was supplied with this review package, so the links show an honest 'not added yet' notice until you provide one.
