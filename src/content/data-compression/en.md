# Data Compression

Compression makes data smaller. There are two kinds, and they promise different things.

**Lossless compression** gives back every byte of the original. It is right for programs, documents, logs and archives. One check decides whether it worked: the restored file is identical to the original.

**Lossy compression** gives back something close to the original. It is used for photographs, sound and video. Here "how small" means nothing without "how close", so every size must stand beside a measure of quality.

No lossless method can make every file smaller. There are fewer short files than long ones, so a lossless method that makes some files shorter must make others longer. A useful method fits the data that people really have.

This section studies both kinds: what can be proved, what must be measured, and how to compare methods fairly.

## What a fair comparison needs

1. Count the whole file: header, palette, tables and side data included.
2. Decode with a separate program that receives only the compressed file, and any model it needs. State the size of that model.
3. Use test data that is public, named and fixed before the run. Never test on data the method was trained on.
4. Name version and settings of every tool.
5. Report time and memory beside size.
6. For lossy methods, compare at equal size or at equal quality, with more than one quality measure.
7. Write down before the run which result would refute the claim.
8. Publish losses as well as wins.

## Roadmap

| Direction | Work | State |
|---|---|---|
| Study | Introduction to lossless and lossy compression | this page |
| Scientific works | How to compare a learned image codec fairly | planned |
| Scientific works | Limits of compact image descriptions | planned |
| Proofs | The counting argument: no lossless method shortens every file | planned |
| Proofs | The statements of "Limits of compact image descriptions" | planned |
| Engineering | A test procedure for image codecs that follows the eight rules | planned |
| Benchmarks | Lossless results on public data sets, published on [cubrim.com](https://cubrim.com/en/evolution/benchmark) | partly available |
| Benchmarks | Lossy image results | planned |

Proofs are written in Lean and published beside the work they belong to. Results of experiments are called measured, never proved.

---

## Labels and page description

| Key | Text |
|---|---|
| Title | Data Compression |
| Overview | Overview |
| Scientific works | Scientific works |
| Proofs | Proofs |
| Engineering | Engineering |
| Benchmarks | Benchmarks |
| Roadmap | Roadmap |
| planned | planned |
| Page description | Compression makes data smaller: what lossless and lossy methods promise, what can be proved, and what must be measured. |
