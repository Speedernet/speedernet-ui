# Changesets

Every change visible to an application using `@speedernet/ui` or `@speedernet/brand` comes with a Changesets file:

```bash
npx changeset
```

Pick the version type (`patch`, `minor`, `major`) and write one sentence, in English, for users. A brand change that applications will see concerns both packages. CI rejects a pull request that changes a package (`projects/ui`, `projects/brand`) without this file; the demo, CI and repository configuration don't need one.

Documentation: https://github.com/changesets/changesets
