class MessageModel {
  final String id;
  final String rentalId;
  final String senderId;
  final String content;
  final DateTime createdAt;
  final String? senderUsername;
  final String? senderEmail;
  final String? senderRole;

  MessageModel({
    required this.id,
    required this.rentalId,
    required this.senderId,
    required this.content,
    required this.createdAt,
    this.senderUsername,
    this.senderEmail,
    this.senderRole,
  });

  factory MessageModel.fromJson(Map<String, dynamic> json) {
    final sender = json['sender'] as Map<String, dynamic>?;
    return MessageModel(
      id: (json['id'] ?? json['_id'] ?? '').toString(),
      rentalId: (json['rentalId'] ?? '').toString(),
      senderId: (json['senderId'] ?? '').toString(),
      content: (json['content'] ?? '').toString(),
      createdAt: DateTime.tryParse((json['createdAt'] ?? '').toString()) ?? DateTime.now(),
      senderUsername: sender != null ? (sender['username'] ?? '').toString() : null,
      senderEmail: sender != null ? (sender['email'] ?? '').toString() : null,
      senderRole: sender != null ? (sender['role'] ?? '').toString() : null,
    );
  }
}
