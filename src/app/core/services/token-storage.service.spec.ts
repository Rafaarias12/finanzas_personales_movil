import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TokenStorageService],
    });
    service = TestBed.inject(TokenStorageService);
  });

  describe('set + get', () => {
    it('should store a value and retrieve it by key', async () => {
      await service.set('access_token', 'mock-token-abc-123');

      const result = await service.get('access_token');

      expect(result).toBe('mock-token-abc-123');
    });

    it('should return null for a key that was never set', async () => {
      const result = await service.get('never_set_key');

      expect(result).toBeNull();
    });

    it('should overwrite previous value on same key', async () => {
      await service.set('access_token', 'first-token');
      await service.set('access_token', 'second-token');

      const result = await service.get('access_token');

      expect(result).toBe('second-token');
    });
  });

  describe('remove', () => {
    it('should remove a stored value so get returns null', async () => {
      await service.set('access_token', 'token-to-remove');
      await service.remove('access_token');

      const result = await service.get('access_token');

      expect(result).toBeNull();
    });

    it('should not throw when removing a non-existent key', async () => {
      // Should not throw
      await expectAsync(service.remove('nonexistent')).toBeResolved();
    });
  });
});
