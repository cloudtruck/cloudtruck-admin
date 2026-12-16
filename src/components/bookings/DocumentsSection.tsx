'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Booking, BookingDocumentRef } from '@/types';
import { FileText, Download, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { getBookingLRDocuments } from './LRDetails';
import { formatDate } from '@/lib/date-utils';

interface DocumentsSectionProps {
  booking: Booking;
}

function isImageDoc(doc: BookingDocumentRef): boolean {
  const fmt = (doc.format || doc.fileType || '').toLowerCase();
  if (fmt && ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'heic'].includes(fmt)) {
    return true;
  }
  return doc.resourceType === 'image' && fmt !== 'pdf';
}

function DocumentList({
  docs,
  labelPrefix,
  onDownload,
}: {
  docs: BookingDocumentRef[];
  labelPrefix: string;
  onDownload: (url: string, filename?: string) => void;
}) {
  return (
    <div className="space-y-2">
      {docs.map((doc, index) => {
        const displayName =
          doc.originalName ||
          `${labelPrefix} ${index + 1}${doc.format ? `.${doc.format}` : ''}`;
        return (
          <div
            key={doc._id || doc.url}
            className="flex items-center justify-between p-3 border rounded-lg gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              {isImageDoc(doc) ? (
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative h-12 w-12 shrink-0 rounded border overflow-hidden block"
                >
                  <Image src={doc.url} alt={displayName} fill className="object-cover" />
                </a>
              ) : (
                <FileText className="h-5 w-5 text-muted-foreground shrink-0" />
              )}
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{displayName}</p>
                {doc.uploadedAt && (
                  <p className="text-xs text-muted-foreground">
                    Uploaded {formatDate(doc.uploadedAt)}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" variant="ghost" asChild>
                <a href={doc.url} target="_blank" rel="noopener noreferrer" aria-label={`View ${displayName}`}>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDownload(doc.url, displayName)}
              >
                <Download className="h-4 w-4 mr-1" />
                Download
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DocumentsSection({ booking }: DocumentsSectionProps) {
  const handleDownload = (url: string, filename?: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (filename) link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const lrDocs = getBookingLRDocuments(booking);
  const podDocs = booking.podDocuments ?? [];
  const loadingDocs = booking.loadingDocuments ?? [];
  const weightSlipDocs = booking.weightSlipDocuments ?? [];
  const otherDocs = booking.otherDocuments ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Documents & Images
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Cargo Images */}
        {booking.images && booking.images.length > 0 ? (
          <div>
            <p className="text-sm font-medium mb-3">Cargo Images ({booking.images.length})</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {booking.images.map((image, index) => (
                <div
                  key={index}
                  className="relative aspect-square rounded-lg border overflow-hidden group"
                >
                  <Image
                    src={image}
                    alt={`Cargo image ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleDownload(image, `cargo-${booking.bookingId}-${index + 1}`)}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 border-2 border-dashed rounded-lg">
            <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No cargo images uploaded</p>
          </div>
        )}

        {/* LR Documents */}
        <div className="pt-4 border-t">
          <p className="text-sm font-medium mb-3">
            Lorry Receipt (LR) {lrDocs.length > 0 ? `(${lrDocs.length})` : ''}
          </p>
          {lrDocs.length > 0 ? (
            <DocumentList docs={lrDocs} labelPrefix="LR Document" onDownload={handleDownload} />
          ) : (
            <div className="text-center py-6 border-2 border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">No LR documents uploaded yet</p>
            </div>
          )}
        </div>

        {/* POD Documents */}
        <div className="pt-4 border-t">
          <p className="text-sm font-medium mb-3">
            Proof of Delivery (POD) {podDocs.length > 0 ? `(${podDocs.length})` : ''}
          </p>
          {podDocs.length > 0 ? (
            <DocumentList docs={podDocs} labelPrefix="POD" onDownload={handleDownload} />
          ) : (
            <div className="text-center py-6 border-2 border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">
                {booking.status === 'delivered' || booking.status === 'pod-received'
                  ? 'No POD documents uploaded'
                  : 'POD will be available after delivery'}
              </p>
            </div>
          )}
        </div>

        {/* Loading Images */}
        <div className="pt-4 border-t">
          <p className="text-sm font-medium mb-3">
            Loading Images {loadingDocs.length > 0 ? `(${loadingDocs.length})` : ''}
          </p>
          {loadingDocs.length > 0 ? (
            <DocumentList
              docs={loadingDocs}
              labelPrefix="Loading Image"
              onDownload={handleDownload}
            />
          ) : (
            <div className="text-center py-6 border-2 border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">
                {['loaded', 'in-transit', 'reached-destination', 'unloading', 'delivered', 'pod-received'].includes(
                  booking.status
                )
                  ? 'No loading images uploaded'
                  : 'Loading images will be available after loading'}
              </p>
            </div>
          )}
        </div>

        {/* Weight Slip Documents */}
        {weightSlipDocs.length > 0 && (
          <div className="pt-4 border-t">
            <p className="text-sm font-medium mb-3">Weight Slips ({weightSlipDocs.length})</p>
            <DocumentList
              docs={weightSlipDocs}
              labelPrefix="Weight Slip"
              onDownload={handleDownload}
            />
          </div>
        )}

        {/* Other Documents */}
        {otherDocs.length > 0 && (
          <div className="pt-4 border-t">
            <p className="text-sm font-medium mb-3">Other Documents ({otherDocs.length})</p>
            <DocumentList
              docs={otherDocs}
              labelPrefix="Document"
              onDownload={handleDownload}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
