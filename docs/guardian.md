# Guardian review · guardian-v1

This is a supervised, in-person process. No public route can create an approval. The application trusts the programme's designated reviewer and the signed evidence held separately. Adult registration still relies on a declaration. A false age or a second address can bypass that declaration. This workflow does not independently authenticate documents or certify legal compliance.

Before working with families, appoint a reviewer, secure an evidence register, define retention and withdrawal procedures including backups, publish a real contact and obtain privacy review. Review [India's Digital Personal Data Protection Rules, 2025, especially rules 1 and 10](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) and applicable commencement dates. Use fictional data for testing.

## Review and issue

1. Show the guardian /guardian and /privacy. Offer /explore without an account. Check the adult's identity and age against reliable original evidence. Check parentage or lawful authority for this student against official records. Resolve discrepancies before proceeding. Confirm the student address with the guardian. Never ask for originals by chat, email or web upload.
2. Have the guardian sign the statement below in person. Store the signed record, evidence types checked, date, reviewer and a unique opaque reference in the protected register. Do not put personal names, government ID numbers or scans in the reference or repository.
3. On a restricted workstation with the backend environment active, use a named operator account. From backend run `python guardian.py PATH_TO_INITIALIZED_DB`. Use the same database as the API. Confirm each review step, enter the reference (8–48 uppercase letters, digits or hyphens) and enter the approved student address. Never use a shared terminal, record its output or log codes. The local database boundary is privileged.
4. Privately hand the guardian the two separate secrets. Only the single-use student code goes to the student. It works for the approved address for 24 hours. Students choose Register and enter that code, then explicitly agree before saving answers. The guardian key cannot read reports. Do not share it with students.
5. If declined, do not issue a code. If the invitation expires, repeat the review with a new reference. Expired rows are removed during invitation checks, issuance or registration. The signed record is separate.

## Statement for signature

I confirm that I am 18 or older and the parent or lawful guardian of the student identified in this private record. I have read guardian-v1 and the privacy notice. I voluntarily authorise the saved account, academic profile, career preferences, budget, reports, progress, optional saved guide messages and account email described there for career exploration. I understand that private exploration is available without signing. I can withdraw at /guardian and request assistance from the reviewer.

Record the student and approved address, guardian, signature, date, reference and reviewer signature on the private copy only. Give a copy and withdrawal instructions to the guardian.

## Withdrawal and recovery

At /guardian the guardian can cancel an invitation or delete the linked account and associated active data. This also invalidates active sessions. For a lost key, repeat the in-person identity and authority checks against the original record. Run `python guardian.py PATH_TO_INITIALIZED_DB --replace-key` with that reference. The previous key stops working. Record withdrawal or replacement in the protected register. Full account deletion also removes the linked grant.

Reconcile backups against withdrawals before any restore. The restore utility discards pending invitations and blocks supervised accounts until reviewed. Do not reactivate a withdrawn account. Purge withdrawn data and obtain fresh consent before re-enrolment. Exported files, backups and paper records need separate handling.
