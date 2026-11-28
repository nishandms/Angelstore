export type DomainStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'FAILED';

export interface CustomDomainDTO {
  id: string;
  storeId: string;
  domain: string;
  status: DomainStatus;
  verificationToken: string;
  verifiedAt?: string | null;
  sslStatus: 'PENDING' | 'ACTIVE' | 'FAILED';
  dnsRecordType: 'CNAME' | 'A';
  dnsTarget: string;
  createdAt: string;
  updatedAt: string;
}

export interface AddDomainInput {
  domain: string;
}

export interface DomainVerificationResult {
  verified: boolean;
  message: string;
  expectedRecord: {
    type: 'CNAME' | 'A';
    host: string;
    target: string;
  };
  detectedRecord?: string | null;
}
