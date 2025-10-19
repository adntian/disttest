/*
  Keystore：
  - 使用 AES-256-GCM 加密敏感字段
  - 主密钥由交互式输入或环境变量注入
  - 每个密文包含独立 kdfSalt 与 iv，确保跨重启可解密
*/
import crypto from 'crypto';

export interface CipherPayload {
  algo: 'aes-256-gcm';
  kdf: 'scrypt';
  kdfSalt: string; // base64
  iv: string; // base64
  authTag: string; // base64
  ciphertext: string; // base64
}

class Keystore {
  private ready = false;
  private master: string | null = null;

  async init(master: string) {
    if (!master || master.length < 8) throw new Error('主密钥太短');
    this.master = master;
    this.ready = true;
  }

  ensureReady() {
    if (!this.ready || !this.master) throw new Error('Keystore 未初始化');
  }

  private async deriveKey(salt: Buffer): Promise<Buffer> {
    return await new Promise<Buffer>((resolve, reject) => {
      crypto.scrypt(this.master!, salt, 32, (err, derived) => {
        if (err) reject(err); else resolve(derived as Buffer);
      });
    });
  }

  async encrypt(plain: string): Promise<CipherPayload> {
    this.ensureReady();
    const kdfSalt = crypto.randomBytes(16);
    const key = await this.deriveKey(kdfSalt);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return {
      algo: 'aes-256-gcm',
      kdf: 'scrypt',
      kdfSalt: kdfSalt.toString('base64'),
      iv: iv.toString('base64'),
      authTag: tag.toString('base64'),
      ciphertext: enc.toString('base64')
    };
  }

  async decrypt(payload: CipherPayload): Promise<string> {
    this.ensureReady();
    const salt = Buffer.from(payload.kdfSalt, 'base64');
    const key = await this.deriveKey(salt);
    const iv = Buffer.from(payload.iv, 'base64');
    const tag = Buffer.from(payload.authTag, 'base64');
    const enc = Buffer.from(payload.ciphertext, 'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    const dec = Buffer.concat([decipher.update(enc), decipher.final()]);
    return dec.toString('utf8');
  }
}

export const keystore = new Keystore();
