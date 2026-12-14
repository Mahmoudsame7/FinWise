import Foundation
import Security

// Native access to the tokens the React Native app keeps in the Keychain
// (src/ExpenseTracker/networking/config/TokenManager.ts via utilities/SecureStorage.ts).
//
// SecureStorage saves each key as a generic password with service "finwise.<key>",
// account "<key>" and the value as the password data, in the data-protection keychain,
// readable after first unlock (react-native-keychain's default). This file must match that.

enum TokenStoreError: Error {
  case notSignedIn        // no tokens saved: the user never signed in, or signed out
  case sessionExpired     // the server rejected the refresh token
  case badResponse
  case keychain(OSStatus)
}

actor TokenStore {
  static let shared = TokenStore()

  private static let accessTokenKey = "access_token"
  private static let refreshTokenKey = "refresh_token"
  private static let servicePrefix = "finwise."

  // Refresh this long before the access token's exp, so it doesn't expire in flight.
  private static let expiryLeeway: TimeInterval = 10

  private var refreshTask: Task<String, Error>?

  /// A usable access token: the saved one if it isn't about to expire, otherwise a refreshed one.
  func validAccessToken() async throws -> String {
    if let token = try Self.read(Self.accessTokenKey), !Self.isExpired(token) {
      return token
    }
    return try await refreshedAccessToken()
  }

  /// Exchanges the saved refresh token for a new token pair, saves both, returns the access token.
  /// Concurrent callers share a single request, because the server accepts each refresh token once.
  func refreshedAccessToken() async throws -> String {
    if let refreshTask {
      return try await refreshTask.value
    }
    let task = Task { try await Self.refresh() }
    refreshTask = task
    defer { refreshTask = nil }
    return try await task.value
  }

  // MARK: - Refresh

  private struct TokenPair: Decodable {
    let accessToken: String
    let refreshToken: String
  }

  private static func refresh() async throws -> String {
    // Read it now, not earlier: the app may have rotated it since.
    guard let refreshToken = try read(refreshTokenKey) else {
      throw TokenStoreError.notSignedIn
    }

    var request = URLRequest(url: FinwiseAPI.baseURL.appendingPathComponent("login/refresh-token"))
    request.httpMethod = "POST"
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.httpBody = try JSONEncoder().encode(["refreshToken": refreshToken])

    let (data, response) = try await URLSession.shared.data(for: request)
    let status = (response as? HTTPURLResponse)?.statusCode ?? 0

    if status == 401 || status == 400 {
      throw TokenStoreError.sessionExpired
    }
    guard (200..<300).contains(status),
          let pair = try? JSONDecoder().decode(TokenPair.self, from: data) else {
      throw TokenStoreError.badResponse
    }

    try write(accessTokenKey, pair.accessToken)
    try write(refreshTokenKey, pair.refreshToken)
    return pair.accessToken
  }

  // MARK: - JWT expiry

  /// True when the JWT's `exp` is past (minus the leeway) or can't be read.
  private static func isExpired(_ jwt: String) -> Bool {
    let parts = jwt.split(separator: ".")
    guard parts.count == 3 else { return true }

    var base64 = String(parts[1])
      .replacingOccurrences(of: "-", with: "+")
      .replacingOccurrences(of: "_", with: "/")
    base64 += String(repeating: "=", count: (4 - base64.count % 4) % 4)

    guard let data = Data(base64Encoded: base64),
          let payload = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
          let exp = payload["exp"] as? TimeInterval else {
      return true
    }
    return Date().addingTimeInterval(expiryLeeway) >= Date(timeIntervalSince1970: exp)
  }

  // MARK: - Keychain

  private static func baseQuery(_ key: String) -> [String: Any] {
    [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: servicePrefix + key,
      kSecUseDataProtectionKeychain as String: true,
    ]
  }

  private static func read(_ key: String) throws -> String? {
    var query = baseQuery(key)
    query[kSecReturnData as String] = true
    query[kSecMatchLimit as String] = kSecMatchLimitOne

    var result: AnyObject?
    let status = SecItemCopyMatching(query as CFDictionary, &result)
    if status == errSecItemNotFound { return nil }
    guard status == errSecSuccess, let data = result as? Data else {
      throw TokenStoreError.keychain(status)
    }
    return String(data: data, encoding: .utf8)
  }

  private static func write(_ key: String, _ value: String) throws {
    let data = Data(value.utf8)

    let updateStatus = SecItemUpdate(
      baseQuery(key) as CFDictionary,
      [kSecValueData as String: data] as CFDictionary
    )
    if updateStatus == errSecSuccess { return }
    guard updateStatus == errSecItemNotFound else {
      throw TokenStoreError.keychain(updateStatus)
    }

    var item = baseQuery(key)
    item[kSecAttrAccount as String] = key
    item[kSecValueData as String] = data
    item[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlock
    let addStatus = SecItemAdd(item as CFDictionary, nil)
    guard addStatus == errSecSuccess else {
      throw TokenStoreError.keychain(addStatus)
    }
  }
}
