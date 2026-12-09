import unittest
from app_inquiries import INBOX, validate_inquiry, build_message

class BookInquiryTests(unittest.TestCase):
    def setUp(self):
        self.data=dict(name='Reader',email='reader@example.com',app='Lumen Grove',message='When will it be available?',website='')
    def test_book(self):
        fields=validate_inquiry(self.data,'book')
        msg=build_message(fields,'book')
        self.assertEqual(msg['To'],INBOX)
        self.assertEqual(msg['Reply-To'],self.data['email'])
        self.assertEqual(msg['Subject'],'PGDevHouse book inquiry: Lumen Grove')
    def test_separate_categories(self):
        with self.assertRaises(ValueError): validate_inquiry(self.data)
        with self.assertRaises(ValueError): validate_inquiry(dict(self.data,app='SinceWhen'),'book')
    def test_upcoming_and_collection(self):
        for title in ['The Quiet Rebuild','No Clean Hands','PGDevHouse Fiction Collection','General book inquiry']:
            self.assertEqual(validate_inquiry(dict(self.data,app=title),'book')['app'],title)

    def test_removed_title(self):
        with self.assertRaises(ValueError): validate_inquiry(dict(self.data,app='Station Four'),'book')
