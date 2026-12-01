# 0.62.0 reasoning

Public Send and private Send only accept a base58 address. The address book stores a display name plus that address. SNS JS Kit `resolve` returns the owner of a `.sns` name. `.sol` stays out because `safeResolve` is not available yet.

The recipient field is usually pasted, but it also accepts typing. A partial string is not a recipient. Blur is not a commit. The line under the field is the only verification of the address that will be used. The label stays fixed so a book icon cannot shift it. The name is not repeated under the field because the field already shows it.

The stored `.sns` target is the name, not the owner at save time. Each send resolves again. The chain payload stays a base58 address.
