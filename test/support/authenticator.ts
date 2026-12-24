import { createHash, generateKeyPairSync, type KeyObject, randomBytes, sign } from "node:crypto";
import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { isoCBOR } from "@simplewebauthn/server/helpers";
import type { AuthSite } from "@/server/env";

/**
 * A passkey device in software. It makes real keys and real signatures, so
 * the tests exercise the same checks a phone would, and it can misbehave on
 * request: another site, no fingerprint, a copied key, a stale counter.
 */

const sha256 = (value: string | Uint8Array) => createHash("sha256").update(value).digest();
const text = (value: Uint8Array) => Buffer.from(value).toString("base64url");

type Misbehaviour = {
  origin?: string;
  rpId?: string;
  /** False when the person was never asked for a face, finger or PIN. */
  verified?: boolean;
  counter?: number;
};

export class Device {
  readonly id = randomBytes(32);
  private readonly key: KeyObject;
  private readonly publicKey: { x: Buffer; y: Buffer };
  private readonly site: AuthSite;
  private counter = 0;
  private handle: string | undefined;

  constructor(site: AuthSite) {
    this.site = site;
    const pair = generateKeyPairSync("ec", { namedCurve: "P-256" });
    this.key = pair.privateKey;
    const jwk = pair.publicKey.export({ format: "jwk" });
    this.publicKey = {
      x: Buffer.from(String(jwk.x), "base64url"),
      y: Buffer.from(String(jwk.y), "base64url"),
    };
  }

  private data(wrong: Misbehaviour, attested: boolean): Buffer {
    const flags = 0x01 | (wrong.verified === false ? 0 : 0x04) | 0x18 | (attested ? 0x40 : 0);
    const counter = Buffer.alloc(4);
    counter.writeUInt32BE(wrong.counter ?? (this.counter += 1));
    return Buffer.concat([sha256(wrong.rpId ?? this.site.id), Buffer.from([flags]), counter]);
  }

  private client(type: string, challenge: string, wrong: Misbehaviour): Buffer {
    return Buffer.from(
      JSON.stringify({ type, challenge, origin: wrong.origin ?? this.site.origin, crossOrigin: false }),
    );
  }

  create(
    options: PublicKeyCredentialCreationOptionsJSON,
    wrong: Misbehaviour = {},
  ): RegistrationResponseJSON {
    this.handle = options.user.id;
    const cose = new Map<number, number | Uint8Array>([
      [1, 2],
      [3, -7],
      [-1, 1],
      [-2, new Uint8Array(this.publicKey.x)],
      [-3, new Uint8Array(this.publicKey.y)],
    ]);
    const length = Buffer.alloc(2);
    length.writeUInt16BE(this.id.length);
    const authData = Buffer.concat([
      this.data(wrong, true),
      Buffer.alloc(16),
      length,
      this.id,
      Buffer.from(isoCBOR.encode(cose)),
    ]);
    const attestation = new Map<string, unknown>([
      ["fmt", "none"],
      ["attStmt", new Map()],
      ["authData", new Uint8Array(authData)],
    ]);
    return {
      id: text(this.id),
      rawId: text(this.id),
      type: "public-key",
      clientExtensionResults: {},
      authenticatorAttachment: "platform",
      response: {
        clientDataJSON: text(this.client("webauthn.create", options.challenge, wrong)),
        attestationObject: text(isoCBOR.encode(attestation as never)),
        transports: ["internal", "hybrid"],
      },
    };
  }

  get(
    options: PublicKeyCredentialRequestOptionsJSON,
    wrong: Misbehaviour & { as?: Device } = {},
  ): AuthenticationResponseJSON {
    const authData = this.data(wrong, false);
    const client = this.client("webauthn.get", options.challenge, wrong);
    // `as` claims to be another device while signing with this one's key.
    const claimed = wrong.as ?? this;
    return {
      id: text(claimed.id),
      rawId: text(claimed.id),
      type: "public-key",
      clientExtensionResults: {},
      authenticatorAttachment: "platform",
      response: {
        clientDataJSON: text(client),
        authenticatorData: text(authData),
        signature: text(sign("sha256", Buffer.concat([authData, sha256(client)]), this.key)),
        userHandle: claimed.handle,
      },
    };
  }
}
