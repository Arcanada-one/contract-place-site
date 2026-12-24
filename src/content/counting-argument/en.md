# No lossless method shortens every file

Every lossless method must keep different files different. Otherwise the original could not be found again.

There are fewer short files than long ones. So there are not enough short results for all files of one length. Some of them must stay as long as they were, or grow.

**An example.** Take all files of exactly 100 bytes. A method that saves 10 bytes or more has at most 2^721 - 1 results to give. There are 2^800 files. So it can do this for fewer than one file in 2^79, which is about 6 followed by 23 zeros.

**And the price.** If a lossless method makes even one file shorter, it makes at least one other file longer. One extra byte can be enough.

Real files can still be compressed well. They are not random: text, tables and pictures repeat themselves. A good method is made for such files and pays with others, for example encrypted or already compressed ones. Those stay about as long as they were, or grow a little.

## What Lean has checked
Lean, a language in which a computer checks each step, accepts the proofs of four statements: [source and instructions](LINK).

## What is not
The proof does not say which files grow, or by how much. It says nothing about lossy methods, and it measures no program. If the decoder needs a dictionary or a model, its size counts too.
