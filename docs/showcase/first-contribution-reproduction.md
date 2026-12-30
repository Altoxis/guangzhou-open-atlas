# First Contribution Reproduction Guide

## 1. Purpose

This document records the independent reproduction of the accepted and rejected example contributions in the synthetic Guangzhou Open Atlas demo.

The purpose is to help new contributors understand the validation workflow and verify that invalid contributions do not modify the original tile.

## 2. Environment

- Operating System: Windows (PowerShell)
- Node.js: v26.13.1
- npm: 11.20.0

## 3. Installation

Install the project dependencies:

```bash
npm install
```

Result:

```text
found 0 vulnerabilities
```

## 4. Automated Tests

Run the project test suite:

```bash
npm test
```

Result:

- Total tests: 34
- Passed: 34
- Failed: 0

All tests passed successfully.

## 5. Project Validation

Run:

```bash
npm run validate
```

Result:

```text
PASS synthetic tile/patch
```

## 6. Accepted Contribution Reproduction

Run:

```bash
node tools/validate.js data/contribution-accepted.json
```

Result:

```text
PASS synthetic tile/patch
```

For browser verification:

1. Run `npm run demo` from the project root directory.
2. Open `http://127.0.0.1:8844/demo/` in a browser.
3. Click **Preview accepted patch**.
4. Click **Test rejected patch**.
5. Verify that the accepted patch is previewed and the rejected patch is rejected without modifying the original tile.

Observed result:

```text
Valid patch: b3 height 65→70. Preview only
```

The accepted patch was successfully previewed.

## 7. Rejected Contribution Reproduction

Run:

```bash
node tools/validate.js data/contribution-rejected.json
```

Result:

```text
Rejected patch scope/style/provenance
```

For browser verification:

1. Open the synthetic demo.
2. Click **Test rejected patch**.

Observed result:

```text
Rejected patch scope/style/provenance
```

The invalid contribution was correctly rejected.

## 8. Original Tile Integrity Verification

After testing both contributions, run:

```bash
git diff -- data/fictional-tile.json
```

Result:

No output was produced.

This confirms that no tracked changes were detected in the original tile.

## 9. Conclusion

Both example contributions were independently reproduced on Windows.

- The accepted contribution passed validation and was previewed successfully.
- The rejected contribution was correctly rejected.
- All 34 automated tests passed.
- No tracked changes were detected in the original tile.

The reproduction was successful, and the observed results matched the expected behaviour.