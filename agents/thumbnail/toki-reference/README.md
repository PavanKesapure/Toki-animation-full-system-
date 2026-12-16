# Toki reference pack (binary PNGs — repo mein nahi hain)

Ye folder thumbnail generation ke liye Toki ki reference images rakhta hai:

- `toki-reference-sheet.png` — 3 poses ek sheet par (PRIMARY reference,
  har thumbnail generation mein pehli reference image)
- `toki-canonical-present.png` — full body canonical pose
- `toki-canonical-surprised.png` — expression reference

PNG binary hain, isliye repo mein commit nahi hote. Clone ke baad
regenerate karo:

```bash
cd mascot-v3 && node qa/make_contact_sheet.mjs   # QA shots banata hai
cd .. && python3 tools/make_toki_reference_sheet.py
```

**Identity lock v2 aur reference protocol is folder mein nahi hai** —
woh `../TOKI-REFERENCE.md` mein hai. Wahi asal sach hai: EK antenna
(coral orb + cream star), amber-brown eyes, coral ear pods, mustard
scarf, chest heartbeat panel, coral sneakers.
