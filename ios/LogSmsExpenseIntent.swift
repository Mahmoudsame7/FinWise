import AppIntents
import Foundation

// "Log SMS Expense" action for the Shortcuts app.
// A Message automation ("message contains EGP") runs it with the SMS text; it posts the text to
// POST /transaction/sms using the tokens the React Native app saved in the Keychain.

enum FinwiseAPI {
  static let baseURL = URL(string: "http://192.168.2.105:3000/")!
}

@available(iOS 16.0, *)
struct LogSmsExpenseIntent: AppIntent {
  static var title: LocalizedStringResource = "Log SMS Expense"
  static var description = IntentDescription("Sends a bank SMS to FinWise to record the transaction.")
  static var openAppWhenRun = false

  @Parameter(title: "Message", inputOptions: String.IntentInputOptions(multiline: true))
  var message: String

  static var parameterSummary: some ParameterSummary {
    Summary("Log \(\.$message) in FinWise")
  }

  func perform() async throws -> some IntentResult & ProvidesDialog {
    do {
      var status = try await postSms(token: try await TokenStore.shared.validAccessToken())

      // The saved access token can still be rejected (e.g. server restarted with a new secret):
      // refresh once and retry.
      if status == 401 {
        status = try await postSms(token: try await TokenStore.shared.refreshedAccessToken())
      }

      guard (200..<300).contains(status) else {
        return .result(dialog: "FinWise couldn't log this expense (error \(status)).")
      }
      return .result(dialog: "Expense logged in FinWise.")
    } catch TokenStoreError.notSignedIn, TokenStoreError.sessionExpired {
      return .result(dialog: "Open FinWise and sign in to log expenses from messages.")
    }
  }

  private func postSms(token: String) async throws -> Int {
    var request = URLRequest(url: FinwiseAPI.baseURL.appendingPathComponent("transaction/sms"))
    request.httpMethod = "POST"
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    request.httpBody = try JSONEncoder().encode(["message": message])

    let (_, response) = try await URLSession.shared.data(for: request)
    return (response as? HTTPURLResponse)?.statusCode ?? 0
  }
}

@available(iOS 16.0, *)
struct FinwiseShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: LogSmsExpenseIntent(),
      phrases: ["Log SMS expense in \(.applicationName)"]
    )
  }
}
