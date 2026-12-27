# Release verification log

## Cloudflare edition · December 26, 2026

The original private installation remains separate. The GitHub repository was empty before the import. The first three application commits contain the curriculum and licensed assets, the mobile application with its account service, and the main branch workflow. The setup commit excludes secrets and build artifacts.

GitHub run 52040665897 passed checkout, clean dependency installation, the verification suite and the audit. The GitHub deploy step was skipped because its required variables were unavailable. This did not establish the state of the separate Workers Builds integration. Local testing used synthetic accounts with simulated Firebase and GitHub responses inside the Worker test and simulated responses for the interface tests. No real email messages were sent. No live student data was used.

| Check | Result |
| --- | --- |
| Course ordering | 2,138 checkpoints across 24 subjects and 142 chapters |
| Instruction and exercises | 2,078 short levels and 5,123 lab checks |
| Integration | 1,643 cumulative checks, 28 projects and capstones |
| Applied assessments | 600 generated exam forms compared with 10,800 independent cases |
| Ontology | 9 files with correct, faulty, initial and invalid examples plus Studio checks |
| Server | 96 local Worker requests including two simulated clients, signup closure, owner protection and session revocation |
| User interface | Account setup, recovery, sign-in, owner confirmation, opening and closing registration, sign-out in an isolated DOM |
| Packaging | TypeScript, production assets, local migrations and HTTP smoke test passed |
| Dependency audit | Zero known vulnerabilities reported at the time of the run |

Deployment remains pending. Use OPERATIONS.md for the runtime settings. Keep enrollment closed in production. Check domain ownership, existing DNS, the certificate, email setup and recovery, owner account 1, progress resumption on a second device, iPhone installation and refresh on a subsequent main push. Record the actual release ID and device evidence only after verification.

## Production URL verification · December 26, 2026

Run 52043714650 passed application checks. The GitHub runner observed Cloudflare delegation for the parent domain and NXDOMAIN for the StackUversity hostname on both logged checks. There was no Cloudflare check reported for that commit. The job could not deploy with the available GitHub inputs. The release check failed as intended. No successful public deployment was observed.

The updated workflow checks production environment inputs in addition to repository settings. A successful build cannot establish that the release is live. The HTTPS endpoint must serve the exact commit, then pass the anonymous account, private resource, install and update checks. Owner activation and physical device checks remain separate.
